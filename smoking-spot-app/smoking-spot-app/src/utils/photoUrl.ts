const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

export function resolvePhotoUrl(photoUrl?: string): string | undefined {
  if (!photoUrl) return undefined;
  if (photoUrl.startsWith("http://") || photoUrl.startsWith("https://")) {
    return photoUrl;
  }
  return `${API_BASE}${photoUrl.startsWith("/") ? "" : "/"}${photoUrl}`;
}
