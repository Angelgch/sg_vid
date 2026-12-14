import { Router } from "express";
import { parseUrl } from "../lib/validate.js";
import { getInfo } from "../services/ytdlp.js";
import { withSlot } from "../lib/limiter.js";

export const infoRouter = Router();

infoRouter.get("/info", async (req, res, next) => {
  try {
    const url = parseUrl(req.query.url);
    const info = await withSlot(() => getInfo(url));
    res.json(info);
  } catch (e) {
    next(e);
  }
});
