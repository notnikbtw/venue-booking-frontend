const API_URL = String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const mediaUrl = (path: string | null | undefined) => {
  if (!path) return undefined;
  return path.startsWith('/') ? `${API_URL}${path}` : path;
};
