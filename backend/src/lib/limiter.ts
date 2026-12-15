import { config } from "../config.js";
import { HttpError } from "./validate.js";

let active = 0;

/** Limita descargas simultáneas. Con MAX_CONCURRENT_JOBS=0 no limita nada. */
export async function withSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (config.maxJobs > 0 && active >= config.maxJobs) {
    throw new HttpError(503, "Servidor ocupado. Intenta en unos segundos.");
  }
  active++;
  try {
    return await fn();
  } finally {
    active--;
  }
}