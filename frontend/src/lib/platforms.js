// Para añadir una plataforma: una línea aquí (y su dominio en ALLOWED_HOSTS del backend).
export const PLATFORMS = [
  { id: "x", name: "X", hosts: ["x.com", "twitter.com"], example: "https://x.com/usuario/status/123…" },
  { id: "tiktok", name: "TikTok", hosts: ["tiktok.com"], example: "https://www.tiktok.com/@usuario/video/123…" },
  { id: "instagram", name: "Instagram", hosts: ["instagram.com"], example: "https://www.instagram.com/reel/abc…" },
  { id: "facebook", name: "Facebook", hosts: ["facebook.com"], example: "https://www.facebook.com/watch/?v=123…" },
  { id: "reddit", name: "Reddit", hosts: ["reddit.com"], example: "https://www.reddit.com/r/sub/comments/…" },
  { id: "vimeo", name: "Vimeo", hosts: ["vimeo.com"], example: "https://vimeo.com/123456" },
];

export function detectPlatform(raw) {
  try {
    const host = new URL(raw.trim()).hostname.replace(/^www\./, "").toLowerCase();
    return PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith("." + h))) ?? null;
  } catch {
    return null;
  }
}

export const FORMATS = {
  mp4: { label: "Video MP4", qualities: [["best", "Mejor disponible"], ["1080", "1080p"], ["720", "720p"], ["480", "480p"], ["360", "360p"]] },
  mp3: { label: "Audio MP3", qualities: [["320", "320 kbps"], ["192", "192 kbps"], ["128", "128 kbps"]] },
};

export function formatDuration(s) {
  if (!s) return "";
  const m = Math.floor(s / 60);
  const sec = String(Math.floor(s % 60)).padStart(2, "0");
  return `${m}:${sec}`;
}
