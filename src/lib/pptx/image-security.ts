const ALLOWED_IMAGE_HOSTS = new Set(["cdn.pixabay.com", "pixabay.com"]);

/**
 * PPTX generation runs on the server, so remote image URLs must be restricted
 * to the provider used by the application.
 */
export function isAllowedPptxImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}
