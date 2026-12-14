// En desarrollo usa el proxy de Vite (/api). En producción define VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL ?? "";

export async function fetchInfo(url, signal) {
  const res = await fetch(`${BASE}/api/info?url=${encodeURIComponent(url)}`, { signal });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "No se pudo analizar el enlace.");
  return data;
}

/** URL de descarga: el navegador la maneja directo (streaming, sin cargar nada en memoria). */
export function downloadUrl(url, format, quality) {
  const p = new URLSearchParams({ url, format, quality });
  return `${BASE}/api/download?${p}`;
}
