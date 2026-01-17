/**
 * Utility functions for Cloudinary video validation and URL parsing
 */

/**
 * Validates if a URL is from Cloudinary
 * Cloudinary video URLs typically have the format:
 * https://res.cloudinary.com/<cloud_name>/video/upload/...
 */
export function isCloudinaryUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }

  try {
    const urlObj = new URL(url);
    return urlObj.hostname.includes('cloudinary.com');
  } catch {
    return false;
  }
}

/**
 * Extracts the public ID from a Cloudinary URL
 * Format: https://res.cloudinary.com/<cloud_name>/video/upload/<public_id>
 */
export function extractCloudinaryPublicId(url: string): string | null {
  if (!isCloudinaryUrl(url)) {
    return null;
  }

  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;

    // Extract public ID from the path
    // Path format: /v<version>/<cloud_name>/video/upload/<public_id>.<ext>
    const match = pathname.match(/\/video\/upload\/(.+?)(?:\.\w+)?$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/**
 * Validates a video URL for the Cloudinary video player
 * Returns true if the URL is valid and from Cloudinary
 */
export function isValidCloudinaryVideoUrl(
  url: string | null | undefined
): boolean {
  return isCloudinaryUrl(url);
}
