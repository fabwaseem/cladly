function getRadianAngle(degreeValue: number) {
  return (degreeValue * Math.PI) / 180;
}

async function getImageSourceType(imageSrc: string): Promise<string | null> {
  if (!imageSrc.startsWith("blob:") && !imageSrc.startsWith("data:")) {
    return null;
  }

  try {
    const response = await fetch(imageSrc);
    return (await response.blob()).type || null;
  } catch {
    return null;
  }
}

function imageHasTransparency(image: HTMLImageElement): boolean {
  const sampleSize = 256;
  const canvas = document.createElement("canvas");
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;

  ctx.clearRect(0, 0, sampleSize, sampleSize);
  ctx.drawImage(image, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  for (let i = 3; i < data.length; i += 4) {
    if (data[i]! < 255) return true;
  }

  return false;
}

function shouldExportPng(image: HTMLImageElement, sourceType: string | null) {
  if (sourceType === "image/png" || sourceType === "image/gif") {
    return true;
  }

  if (sourceType === "image/webp") {
    return imageHasTransparency(image);
  }

  return imageHasTransparency(image);
}

export async function getCroppedImageBlob(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number },
  rotation = 0,
): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.setAttribute("crossOrigin", "anonymous");
    img.src = imageSrc;
  });

  const sourceType = await getImageSourceType(imageSrc);
  const exportPng = shouldExportPng(image, sourceType);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    throw new Error("Could not crop image");
  }

  const maxSize = Math.max(image.width, image.height);
  const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

  canvas.width = safeArea;
  canvas.height = safeArea;
  ctx.clearRect(0, 0, safeArea, safeArea);

  ctx.translate(safeArea / 2, safeArea / 2);
  ctx.rotate(getRadianAngle(rotation));
  ctx.translate(-safeArea / 2, -safeArea / 2);
  ctx.drawImage(
    image,
    safeArea / 2 - image.width * 0.5,
    safeArea / 2 - image.height * 0.5,
  );

  const data = ctx.getImageData(0, 0, safeArea, safeArea);
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  ctx.clearRect(0, 0, pixelCrop.width, pixelCrop.height);
  ctx.putImageData(
    data,
    Math.round(0 - safeArea / 2 + image.width * 0.5 - pixelCrop.x),
    Math.round(0 - safeArea / 2 + image.height * 0.5 - pixelCrop.y),
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not export cropped image"));
          return;
        }
        resolve(blob);
      },
      exportPng ? "image/png" : "image/jpeg",
      exportPng ? undefined : 0.92,
    );
  });
}
