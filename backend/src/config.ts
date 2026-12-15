// Carga backend/.env si existe (opcional). Node 20.12+ lo trae incluido, no hace falta instalar nada.
try {
  process.loadEnvFile();
} catch {
  /* no hay .env: se usan los valores por defecto */
}

const num = (v: string | undefined, d: number) => (v && !Number.isNaN(+v) ? +v : d);

const DEFAULT_HOSTS = [
  "youtube.com", "youtu.be",
  "x.com", "twitter.com",
  "tiktok.com",
  "instagram.com",
  "facebook.com", "fb.watch",
  "reddit.com", "redd.it",
  "twitch.tv",
  "vimeo.com",
  "soundcloud.com",
  "dailymotion.com", "dai.ly",
  "pinterest.com", "pin.it",
].join(",");

export const config = {
  port: num(process.env.PORT, 3001),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  allowedHosts: (process.env.ALLOWED_HOSTS ?? DEFAULT_HOSTS)
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean),

  // ── LÍMITES ── 0 (o vacío) = sin límite. Para activarlos, ponlos en backend/.env
  maxDuration: num(process.env.MAX_DURATION_SECONDS, 0), // duración máxima del video
  maxFilesize: process.env.MAX_FILESIZE ?? "", // ej. 500M
  maxJobs: num(process.env.MAX_CONCURRENT_JOBS, 0), // descargas a la vez
  rateLimitPerMinute: num(process.env.RATE_LIMIT_PER_MINUTE, 0), // peticiones por IP por minuto

  // Seguro contra procesos colgados (no es un límite de uso)
  jobTimeoutMs: num(process.env.JOB_TIMEOUT_MINUTES, 30) * 60_000,

  // YouTube necesita un runtime de JavaScript. "node" ya lo tienes instalado; pon vacío si usas Deno
  jsRuntime: process.env.YTDLP_JS_RUNTIME ?? "node",
};