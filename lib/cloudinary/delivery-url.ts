export type CloudinaryDeliveryOptions = {
  width?: number;
  height?: number;
  crop?: "limit" | "fill" | "scale" | "fit";
  quality?: "auto" | "auto:good" | "auto:best" | number;
  format?: "auto";
  dpr?: "auto";
};

const CLOUDINARY_UPLOAD_MARKER = "/upload/";

export function isCloudinaryUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname === "res.cloudinary.com" || hostname.endsWith(".res.cloudinary.com");
  } catch {
    return false;
  }
}

function buildTransformString(options: CloudinaryDeliveryOptions): string {
  const parts: string[] = [];

  if (options.width) parts.push(`w_${options.width}`);
  if (options.height) parts.push(`h_${options.height}`);
  if (options.crop) parts.push(`c_${options.crop}`);
  parts.push(`f_${options.format ?? "auto"}`);
  parts.push(`q_${options.quality ?? "auto"}`);
  if (options.dpr) parts.push(`dpr_${options.dpr}`);

  return parts.join(",");
}

function isTransformSegment(segment: string): boolean {
  return (
    segment.includes("_") &&
    !segment.includes(".") &&
    /^[a-z0-9_,.:+-]+$/i.test(segment)
  );
}

/** Strip existing transformation segments after `/upload/`. */
export function stripCloudinaryTransforms(pathAfterUpload: string): string {
  const parts = pathAfterUpload.split("/").filter(Boolean);
  const kept: string[] = [];

  for (const part of parts) {
    if (/^v\d+$/.test(part)) {
      kept.push(part, ...parts.slice(parts.indexOf(part) + 1));
      return kept.join("/");
    }

    if (isTransformSegment(part)) {
      continue;
    }

    kept.push(part, ...parts.slice(parts.indexOf(part) + 1));
    return kept.join("/");
  }

  return pathAfterUpload;
}

/** Apply Cloudinary fetch/format transforms to a delivery URL. */
export function cloudinaryDeliveryUrl(
  url: string,
  options: CloudinaryDeliveryOptions,
): string {
  if (!isCloudinaryUrl(url)) return url;

  const markerIndex = url.indexOf(CLOUDINARY_UPLOAD_MARKER);
  if (markerIndex === -1) return url;

  const prefix = url.slice(0, markerIndex + CLOUDINARY_UPLOAD_MARKER.length);
  const suffix = stripCloudinaryTransforms(
    url.slice(markerIndex + CLOUDINARY_UPLOAD_MARKER.length),
  );
  const transform = buildTransformString(options);

  return `${prefix}${transform}/${suffix}`;
}

export function cloudinarySrcSet(
  url: string,
  widths: number[],
  options: Omit<CloudinaryDeliveryOptions, "width"> = {},
): string | undefined {
  if (!isCloudinaryUrl(url)) return undefined;

  return widths
    .map((width) => {
      const src = cloudinaryDeliveryUrl(url, { ...options, width });
      return `${src} ${width}w`;
    })
    .join(", ");
}
