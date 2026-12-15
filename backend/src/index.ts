import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { config } from "./config.js";
import { HttpError } from "./lib/validate.js";
import { infoRouter } from "./routes/info.js";
import { downloadRouter } from "./routes/download.js";

const app = express();
app.set("trust proxy", 1); // detrás del proxy de Render/Fly/Railway
app.use(cors({ origin: config.corsOrigin }));

if (config.rateLimitPerMinute > 0) {
  app.use(rateLimit({ windowMs: 60_000, limit: config.rateLimitPerMinute, standardHeaders: true, legacyHeaders: false }));
}

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", infoRouter, downloadRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Algo salió mal en el servidor." });
});

app.listen(config.port, () => console.log(`sg_vid API en http://localhost:${config.port}`));