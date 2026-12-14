import { spawn } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { config } from "../config.js";
import { HttpError, type Format } from "../lib/validate.js";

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
      console.error("[yt-dlp]", err.trim().split("\n").pop());
      reject(new HttpError(422, "No se pudo leer este enlace. ¿Es público y tiene video?"));
    });
  });
}

const BASE = ["--no-playlist", "--no-warnings", "--no-exec", "--ignore-config"];

export interface VideoInfo {
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  heights: number[];
}

export async function getInfo(url: string): Promise<VideoInfo> {
  const json = await run([...BASE, "-J", "--", url], 30_000);
  const d = JSON.parse(json);
  const heights: number[] = [
    ...new Set<number>((d.formats ?? []).map((f: any) => f.height).filter((h: unknown) => typeof h === "number")),
  ].sort((a, b) => a - b);
  if (d.duration && d.duration > config.maxDuration) {
    throw new HttpError(413, "El video es demasiado largo para este servicio.");
  }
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
        ...formatArgs(format, quality),
        "--max-filesize", config.maxFilesize,
        "--match-filter", `!is_live & duration<=${config.maxDuration}`,
        "--concurrent-fragments", "4",
        "-o", join(dir, "video.%(ext)s"),
        "--", url,
      ],
      config.jobTimeoutMs,
    );
    const files = await readdir(dir);
    const file = files.find((f) => f.endsWith("." + format));
    if (!file) throw new HttpError(422, "No se pudo generar el archivo (puede superar el límite de tamaño).");
    return { path: join(dir, file), filename: `sg_vid.${format}`, cleanup };
  } catch (e) {
    await cleanup();
    throw e;
  }
}
