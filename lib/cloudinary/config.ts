import "server-only";

export function getCloudinaryCloudName() {
  return (
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    ""
  );
}

export function getCloudinaryApiKey() {
  return process.env.CLOUDINARY_API_KEY?.trim() || "";
}

export function getCloudinaryApiSecret() {
  return process.env.CLOUDINARY_API_SECRET?.trim() || "";
}

export function isCloudinaryConfigured() {
  return Boolean(
    getCloudinaryCloudName() &&
      getCloudinaryApiKey() &&
      getCloudinaryApiSecret(),
  );
}

export function getPublicCloudinaryCloudName() {
  return (
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    getCloudinaryCloudName()
  );
}
