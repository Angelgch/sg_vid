import { Router } from "express";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { parseFormat, parseUrl } from "../lib/validate.js";
import { download } from "../services/ytdlp.js";
import { withSlot } from "../lib/limiter.js";

export const downloadRouter = Router();

// GET para que el navegador gestione la descarga nativamente (sin cargar el archivo en memoria)
downloadRouter.get("/download", async (req, res, next) => {
  try {
    const url = parseUrl(req.query.url);
    const { format, quality } = parseFormat(req.query.format, req.query.quality);
    const result = await withSlot(() => download(url, format, quality));
    const { size } = await stat(result.path);

    res.setHeader("Content-Type", format === "mp3" ? "audio/mpeg" : "video/mp4");
    res.setHeader("Content-Length", size);
    res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);

    const stream = createReadStream(result.path);
    stream.pipe(res);
    res.on("close", () => {
      stream.destroy();
      result.cleanup().catch(() => {});
    });
  } catch (e) {
    next(e);
  }
});
