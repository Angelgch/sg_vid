import { config } from "../config.js";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Valida que sea http(s) y que el dominio esté en la lista permitida. */
export function parseUrl(raw: unknown): string {
  if (typeof raw !== "string" || raw.length > 2048) throw new HttpError(400, "Pega un enlace válido.");
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new HttpError(400, "Pega un enlace válido.");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new HttpError(400, "Pega un enlace válido.");
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const ok = config.allowedHosts.some((h) => host === h || host.endsWith("." + h));
  if (!ok) throw new HttpError(400, "Esta plataforma todavía no está disponible.");
  return u.toString();
}

export const FORMATS = ["mp4", "mp3"] as const;
export type Format = (typeof FORMATS)[number];

export const MP4_QUALITIES = ["360", "480", "720", "1080", "best"] as const;
export const MP3_QUALITIES = ["128", "192", "320"] as const;

export function parseFormat(format: unknown, quality: unknown): { format: Format; quality: string } {
  if (format !== "mp4" && format !== "mp3") throw new HttpError(400, "Formato no válido.");
  const list: readonly string[] = format === "mp4" ? MP4_QUALITIES : MP3_QUALITIES;
  const q = typeof quality === "string" ? quality : "";
  if (!list.includes(q)) throw new HttpError(400, "Calidad no válida.");
  return { format, quality: q };
}
