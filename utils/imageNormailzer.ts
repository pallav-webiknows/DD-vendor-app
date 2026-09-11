const API_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL ?? "";

export function getImageUrl(
  path?: string | null,
  version?: string | number | null,
): string | undefined {
  if (!path) {
    return undefined;
  }

  const imagePath = path.trim();

  if (!imagePath) {
    return undefined;
  }
  if (/^https?:\/\//i.test(imagePath)) {
    return addVersion(imagePath, version);
  }

  if (!API_URL) {
    return undefined;
  }

  const baseUrl = API_URL.replace(/\/+$/, "");

  const normalizedPath = imagePath.replace(/\\/g, "/").replace(/^\/+/, "");

  const url = `${baseUrl}/${normalizedPath}`;

  return addVersion(url, version);
}

function addVersion(url: string, version?: string | number | null): string {
  if (version === undefined || version === null || version === "") {
    return url;
  }

  const separator = url.includes("?") ? "&" : "?";

  return `${url}${separator}v=${encodeURIComponent(String(version))}`;
}
