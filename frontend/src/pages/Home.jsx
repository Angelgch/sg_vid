import { useEffect, useRef, useState } from "react";
import Logo from "../components/Logo.jsx";
import PlatformPicker from "../components/PlatformPicker.jsx";
import UrlInput from "../components/UrlInput.jsx";
import ResultCard from "../components/ResultCard.jsx";
import { fetchInfo } from "../lib/api.js";
import { PLATFORMS, detectPlatform } from "../lib/platforms.js";
import "./Home.css";

export default function Home() {
  const [platformId, setPlatformId] = useState("x");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const platform = PLATFORMS.find((p) => p.id === platformId);

  // Si pegas un enlace de otra plataforma, la selecciona sola
  useEffect(() => {
    const found = detectPlatform(url);
    if (found && found.id !== platformId) setPlatformId(found.id);
  }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

  function changeUrl(v) {
    setUrl(v);
    if (status !== "idle") { setStatus("idle"); setInfo(null); setError(""); }
  }

  async function analyze() {
    const found = detectPlatform(url);
    if (!found) { setStatus("error"); setError("Pega un enlace completo (empieza con https://)."); return; }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStatus("loading"); setError("");
    try {
      const data = await fetchInfo(url.trim(), ctrl.signal);
      setInfo(data); setStatus("ready");
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(e.message); setStatus("error");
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
        <PlatformPicker value={platformId} onChange={setPlatformId} />
        <UrlInput
          value={url}
          onChange={changeUrl}
          onSubmit={analyze}
          placeholder={platform.example}
          loading={status === "loading"}
        />
        {status === "error" && <p className="home__error" role="alert">{error}</p>}
        {status === "ready" && info && <ResultCard url={url.trim()} info={info} />}
      </section>
    </div>
  );
}
