import { useEffect, useState } from "react";
import { PLATFORMS } from "../lib/platforms.js";
import "./PlatformBadge.css";

const ROTATE_MS = 1800;

// Sin enlace: rota "YouTube? · X? · Reddit?…" · Con enlace: se rellena con la plataforma detectada
export default function PlatformBadge({ platform, unsupported }) {
  const [i, setI] = useState(0);
  const idle = !platform && !unsupported;

  useEffect(() => {
    if (!idle) return;
    const id = setInterval(() => setI((n) => (n + 1) % PLATFORMS.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [idle]);

  let text, state;
  if (platform) { text = `✓ ${platform.name}`; state = "is-found"; }
  else if (unsupported) { text = "No compatible"; state = "is-error"; }
  else { text = `${PLATFORMS[i].name}?`; state = "is-idle"; }

  return (
    <span className={`badge ${state}`} aria-hidden={idle} aria-live={idle ? "off" : "polite"}>
      {/* key = al cambiar el texto, React lo vuelve a crear y se dispara la animación de entrada */}
      <span key={text} className="badge__word">{text}</span>
    </span>
  );
}