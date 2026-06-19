import {
  cloudinaryDeliveryUrl,
  cloudinarySrcSet,
  isCloudinaryUrl,
} from "@/lib/cloudinary/delivery-url";

const UNSPLASH_HOST = "images.unsplash.com";

export type DeliverImageOptions = {
  width: number;
  height?: number;
  crop?: "limit" | "fill";
};

export const IMAGE_DELIVERY = {
  hero: { width: 800, crop: "limit" as const },
  content: { width: 600, crop: "limit" as const },
  gallery: { width: 400, height: 400, crop: "fill" as const },
  thumbnail: { width: 96, height: 96, crop: "fill" as const },
  thumbInline: { width: 48, height: 48, crop: "fill" as const },
  product: { width: 112, height: 112, crop: "fill" as const },
} satisfies Record<string, DeliverImageOptions>;

function optimizeUnsplashUrl(url: string, options: DeliverImageOptions): string {
  const parsed = new URL(url);
  parsed.searchParams.set("w", String(options.width));
  parsed.searchParams.set("q", "75");
  parsed.searchParams.set("auto", "format");
  parsed.searchParams.set("fit", options.crop === "fill" ? "crop" : "crop");
  if (options.height) {
    parsed.searchParams.set("h", String(options.height));
  }
  return parsed.toString();
}

/** Build an optimized delivery URL for Cloudinary, Unsplash, or passthrough hosts. */
export function deliverImageUrl(
  url: string,
  options: DeliverImageOptions,
): string {
  if (!url.trim()) return url;

  if (isCloudinaryUrl(url)) {
    return cloudinaryDeliveryUrl(url, {
      width: options.width,
      height: options.height,
      crop: options.crop ?? "limit",
      format: "auto",
      quality: "auto",
    });
  }

  try {
    const parsed = new URL(url);
    if (parsed.hostname === UNSPLASH_HOST) {
      return optimizeUnsplashUrl(url, options);
    }
  } catch {
    return url;
  }

  return url;
}

export function deliverImageSrcSet(
  url: string,
  widths: number[] = [400, 600, 800, 1200],
  options: Omit<DeliverImageOptions, "width"> = { crop: "limit" },
): string | undefined {
  if (isCloudinaryUrl(url)) {
    return cloudinarySrcSet(url, widths, {
      height: options.height,
      crop: options.crop ?? "limit",
      format: "auto",
      quality: "auto",
    });
  }

  try {
    const parsed = new URL(url);
    if (parsed.hostname !== UNSPLASH_HOST) return undefined;

    return widths
      .map((width) => `${deliverImageUrl(url, { ...options, width })} ${width}w`)
      .join(", ");
  } catch {
    return undefined;
  }
}

export function deliverImageSizes(maxWidth = 600): string {
  return `(max-width: 640px) 100vw, ${maxWidth}px`;
}

/** @deprecated Use deliverImageUrl */
export function optimizeRemoteImageUrl(url: string, width: number): string {
  return deliverImageUrl(url, { width, crop: "limit" });
}

/** @deprecated Use deliverImageSrcSet */
export function remoteImageSrcSet(
  url: string,
  widths: number[] = [400, 600, 800, 1200],
): string | undefined {
  return deliverImageSrcSet(url, widths, { crop: "limit" });
}

/** @deprecated Use deliverImageSizes */
export function remoteImageSizes(maxWidth = 600): string {
  return deliverImageSizes(maxWidth);
}
