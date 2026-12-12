import { api } from "../services/api";

export function resolveAvatarUrl(avatarUrl?: string | null): string | null {
  if (!avatarUrl) return null;
  if (/^https?:\/\//i.test(avatarUrl) || avatarUrl.startsWith("blob:")) {
    return avatarUrl;
  }

  const baseUrl = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
  const cleanPath = avatarUrl.replace(/^\/+/, "");

  if (cleanPath.startsWith("files/")) {
    return `${baseUrl}/${cleanPath}`;
  }

  return `${baseUrl}/files/${cleanPath}`;
}
