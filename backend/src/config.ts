const num = (v: string | undefined, d: number) => (v && !Number.isNaN(+v) ? +v : d);

export const config = {
  port: num(process.env.PORT, 3001),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  allowedHosts: (
    process.env.ALLOWED_HOSTS ??
    "x.com,twitter.com,tiktok.com,instagram.com,facebook.com,reddit.com,vimeo.com,twitch.tv,soundcloud.com"
  )
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean),
  maxDuration: num(process.env.MAX_DURATION_SECONDS, 3600),
  maxFilesize: process.env.MAX_FILESIZE ?? "500M",
  maxJobs: num(process.env.MAX_CONCURRENT_JOBS, 2),
  jobTimeoutMs: 5 * 60 * 1000,
};
