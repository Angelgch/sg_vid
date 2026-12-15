import { useEffect, useRef, useState } from "react";
import Logo from "../components/Logo.jsx";
import UrlInput from "../components/UrlInput.jsx";
import ResultCard from "../components/ResultCard.jsx";
import { fetchInfo } from "../lib/api.js";
import { detectPlatform, isUrl, normalizeUrl } from "../lib/platforms.js";
import "./Home.css";

const SWEEP_MS = 420; // duración de la animación de la escoba (igual que en el CSS)

export default function Home() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [sweeping, setSweeping] = useState(false);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  // La plataforma se detecta sola a partir del enlace
  const platform = detectPlatform(url);
  const unsupported = isUrl(url) && !platform;
  const canClear = url !== "" || status !== "idle";

  useEffect(() => () => {
    abortRef.current?.abort();
    clearTimeout(timerRef.current);
  }, []);

  function resetResult() {
    abortRef.current?.abort();
    setStatus("idle");
    setInfo(null);
    setError("");
  }

  // Si editas el enlace, el resultado anterior ya no aplica: se limpia
  function changeUrl(value) {
    setUrl(value);
    if (status !== "idle") resetResult();
  }

  // Botón de la escoba: anima y deja todo en blanco (enlace, resultado y opciones)
  function clearAll() {
    if (sweeping || !canClear) return;
    setSweeping(true);
    timerRef.current = setTimeout(() => {
      resetResult();
      setUrl("");
      setSweeping(false);
    }, SWEEP_MS);
  }

  async function analyze() {
    if (!platform) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStatus("loading");
    setError("");
    setInfo(null);
    try {
      const data = await fetchInfo(normalizeUrl(url), ctrl.signal);
      setInfo(data);
      setStatus("ready");
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(e.message);
      setStatus("error");
    }
  }

  return (
    <div className="container home">
      <section className="home__hero">
        <Logo size={96} spin={status === "loading" ? "always" : "hover"} />
        <div>
          <h1>Pega el enlace.<br />Elige MP4 o MP3.</h1>
          <p className="home__lead">Descarga video o audio de tus redes sin instalar nada.</p>
        </div>
      </section>

      <section className="home__form" aria-live="polite">
        <UrlInput
          value={url}
          onChange={changeUrl}
          onSubmit={analyze}
          onClear={clearAll}
          platform={platform}
          unsupported={unsupported}
          loading={status === "loading"}
          sweeping={sweeping}
          canClear={canClear && !sweeping}
        />
        {status === "error" && (
          <p className={"home__error" + (sweeping ? " is-sweeping" : "")} role="alert">{error}</p>
        )}
        {unsupported && status !== "error" && (
          <p className="home__hint">Esa plataforma todavía no está disponible.</p>
        )}
        {status === "ready" && info && (
          <div className={"home__result" + (sweeping ? " is-sweeping" : "")}>
            <ResultCard url={normalizeUrl(url)} info={info} />
          </div>
        )}
      </section>
    </div>
  );
}