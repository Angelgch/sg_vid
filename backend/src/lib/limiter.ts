import { config } from "../config.js";
import { HttpError } from "./validate.js";

let active = 0;

/** Limita trabajos simultáneos para que el servidor no se sature. */
export async function withSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (active >= config.maxJobs) throw new HttpError(503, "Servidor ocupado. Intenta en unos segundos.");
  active++;
  try {
    return await fn();
  } finally {
    active--;
  }
}
