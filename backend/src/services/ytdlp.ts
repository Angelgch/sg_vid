import { spawn } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { config } from "../config.js";
import { HttpError, type Format } from "../lib/validate.js";

/** Traduce los errores técnicos de yt-dlp a mensajes que se entienden. */
function friendlyError(stderr: string): string {
  const s = stderr.toLowerCase();
  if (s.includes("not a bot") || s.includes("sign in to confirm"))
    return "YouTube pide verificar que no eres un bot. Pasa mucho en servidores en la nube; desde tu PC en casa es raro.";
  if (s.includes("private video") || s.includes("this video is private")) return "El video es privado.";
  if (s.includes("confirm your age") || s.includes("age-restricted")) return "El video tiene restricción de edad.";
  if (s.includes("login required") || s.includes("log in") || s.includes("cookies"))
    return "Esta plataforma pide iniciar sesión para ver este contenido.";
  if (s.includes("no video could be found") || s.includes("no video formats") || s.includes("there is no video"))
    return "Ese enlace no tiene video.";
  if (s.includes("unavailable")) return "El video no está disponible (borrado o bloqueado en tu país).";
  if (s.includes("ffmpeg") && (s.includes("not found") || s.includes("not installed")))
    return "Falta instalar ffmpeg en el servidor.";
  return "No se pudo leer este enlace. ¿Es público y tiene video?";
}

/** Ejecuta yt-dlp SIN shell (los argumentos van en array) y devuelve stdout. */
function run(args: string[], timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn("yt-dlp", args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), timeoutMs);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", () => {
      clearTimeout(timer);
      reject(new HttpError(500, "yt-dlp no está instalado en el servidor."));
    });
    p.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) return resolve(out);
      console.error("[yt-dlp]", err.trim().split("\n").slice(-6).join("\n"));
      reject(new HttpError(422, friendlyError(err)));
    });
  });
}

const BASE = ["--no-playlist", "--no-warnings", "--no-exec", "--ignore-config"];

/** Opciones extra según la plataforma. YouTube necesita un runtime de JavaScript. */
function siteArgs(url: string): string[] {
  const host = new URL(url).hostname.toLowerCase();
  const isYoutube = host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com");
  return isYoutube && config.jsRuntime ? ["--js-runtimes", config.jsRuntime] : [];
}

export interface VideoInfo {
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  heights: number[];
}

export async function getInfo(url: string): Promise<VideoInfo> {
  const json = await run([...BASE, ...siteArgs(url), "-J", "--", url], 60_000);
  const d = JSON.parse(json);
  if (d.is_live) throw new HttpError(422, "Las transmisiones en vivo no se pueden descargar.");
  if (config.maxDuration > 0 && d.duration && d.duration > config.maxDuration) {
    throw new HttpError(413, "El video es demasiado largo para este servicio.");
  }
  const heights: number[] = [
    ...new Set<number>((d.formats ?? []).map((f: any) => f.height).filter((h: unknown) => typeof h === "number")),
  ].sort((a, b) => a - b);
  return {
    title: d.title ?? "video",
    thumbnail: d.thumbnail ?? null,
    duration: d.duration ?? null,
    uploader: d.uploader ?? null,
    heights,
  };
}

function formatArgs(format: Format, quality: string): string[] {
  if (format === "mp3") {
    return ["-f", "ba/b", "-x", "--audio-format", "mp3", "--audio-quality", `${quality}K`];
  }
  // Prioriza H.264 + AAC en mp4: al unir pistas solo hace remux (copiar, sin recodificar) = muy rápido
  const h = quality === "best" ? "" : `[height<=${quality}]`;
  const sel = `bv*${h}[ext=mp4]+ba[ext=m4a]/b${h}[ext=mp4]/bv*${h}+ba/b${h}/b`;
  return ["-f", sel, "--merge-output-format", "mp4"];
}

/** Filtros opcionales: nunca en vivo (no terminan jamás) y, si lo activas, duración máxima. */
function limitArgs(): string[] {
  const filter = config.maxDuration > 0 ? `!is_live & duration<=?${config.maxDuration}` : "!is_live";
  const args = ["--match-filter", filter];
  if (config.maxFilesize) args.push("--max-filesize", config.maxFilesize);
  return args;
}

export interface DownloadResult {
  path: string;
  filename: string;
  cleanup: () => Promise<void>;
}

/** Descarga a una carpeta temporal, la usa para el streaming y se borra al terminar. */
export async function download(url: string, format: Format, quality: string): Promise<DownloadResult> {
  const dir = await mkdtemp(join(tmpdir(), "sgvid-"));
  const cleanup = () => rm(dir, { recursive: true, force: true });
  try {
    await run(
      [
        ...BASE,
        ...siteArgs(url),
        ...formatArgs(format, quality),
        ...limitArgs(),
        "--concurrent-fragments", "4",
        "-o", join(dir, "video.%(ext)s"),
        "--", url,
      ],
      config.jobTimeoutMs,
    );
    const files = await readdir(dir);
    const file = files.find((f) => f.endsWith("." + format));
    if (!file) throw new HttpError(422, "No se pudo generar el archivo (¿es una transmisión en vivo o supera un límite activo?).");
    return { path: join(dir, file), filename: `sg_vid.${format}`, cleanup };
  } catch (e) {
    await cleanup();
    throw e;
  }
}