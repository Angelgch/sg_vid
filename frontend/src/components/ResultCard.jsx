import { useState } from "react";
import FormatSelector from "./FormatSelector.jsx";
import { downloadUrl } from "../lib/api.js";
import { formatDuration } from "../lib/platforms.js";
import "./ResultCard.css";

export default function ResultCard({ url, info }) {
  const [format, setFormat] = useState("mp4");
  const [quality, setQuality] = useState("best");

  function changeFormat(f) {
    setFormat(f);
    setQuality(f === "mp4" ? "best" : "192");
  }

  return (
    <article className="result">
      <div className="result__media">
        {info.thumbnail && <img src={info.thumbnail} alt="" referrerPolicy="no-referrer" />}
        {info.duration ? <span className="result__time">{formatDuration(info.duration)}</span> : null}
      </div>
      <div className="result__body">
        <h2 className="result__title">{info.title}</h2>
        {info.uploader && <p className="result__by">{info.uploader}</p>}
        <FormatSelector
          format={format}
          quality={quality}
          onFormat={changeFormat}
          onQuality={setQuality}
          heights={info.heights}
        />
        <a className="btn result__btn" href={downloadUrl(url, format, quality)}>
          Descargar {format.toUpperCase()}
        </a>
        <p className="result__hint">La descarga empieza cuando el servidor termina de preparar el archivo.</p>
      </div>
    </article>
  );
}
