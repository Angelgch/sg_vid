// Para añadir una plataforma: una entrada aquí + sus dominios en DEFAULT_HOSTS (backend/src/config.ts).
export const PLATFORMS = [
  { id: "youtube", name: "YouTube", hosts: ["youtube.com", "youtu.be"] },
  { id: "x", name: "X", hosts: ["x.com", "twitter.com"] },
  { id: "tiktok", name: "TikTok", hosts: ["tiktok.com"] },
  { id: "instagram", name: "Instagram", hosts: ["instagram.com"] },
  { id: "facebook", name: "Facebook", hosts: ["facebook.com", "fb.watch"] },
  { id: "reddit", name: "Reddit", hosts: ["reddit.com", "redd.it"] },
  { id: "twitch", name: "Twitch", hosts: ["twitch.tv"] },
  { id: "vimeo", name: "Vimeo", hosts: ["vimeo.com"] },
  { id: "soundcloud", name: "SoundCloud", hosts: ["soundcloud.com"] },
  { id: "dailymotion", name: "Dailymotion", hosts: ["dailymotion.com", "dai.ly"] },
  { id: "pinterest", name: "Pinterest", hosts: ["pinterest.com", "pin.it"] },
];

/** Acepta "youtube.com/watch?v=..." sin https y lo completa. */
export function normalizeUrl(raw) {
  const t = raw.trim();
  if (!t || /\s/.test(t) || /^https?:\/\//i.test(t)) return t;
  return /^[\w-]+(\.[\w-]+)+(\/|\?|$)/.test(t) ? `https://${t}` : t;
}

function parse(raw) {
  try {
    return new URL(normalizeUrl(raw));
  } catch {
    return null;
  }
}

/** ¿Parece un enlace completo? (para no marcar error mientras la persona aún escribe) */
export function isUrl(raw) {
  const u = parse(raw);
  return !!u && /^https?:$/.test(u.protocol) && u.hostname.includes(".");
}

/** Detecta la plataforma a partir del enlace. Devuelve null si no es compatible. */
export function detectPlatform(raw) {
  const u = parse(raw);
  if (!u || !/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^www\./, "").toLowerCase();
  return PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith("." + h))) ?? null;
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