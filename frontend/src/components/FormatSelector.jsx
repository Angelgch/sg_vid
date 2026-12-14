import { FORMATS } from "../lib/platforms.js";
import "./FormatSelector.css";

export default function FormatSelector({ format, quality, onFormat, onQuality, heights }) {
  const maxH = heights?.length ? Math.max(...heights) : null;
  // En MP4 oculta calidades mayores a las que el video realmente tiene
  const options = FORMATS[format].qualities.filter(
    ([v]) => format !== "mp4" || v === "best" || !maxH || +v <= maxH,
  );

  return (
    <div className="fmt">
      <div className="fmt__tabs" role="radiogroup" aria-label="Formato">
        {Object.entries(FORMATS).map(([id, f]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={format === id}
            className={"fmt__tab" + (format === id ? " is-active" : "")}
            onClick={() => onFormat(id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <label className="fmt__quality">
        <span>Calidad</span>
        <select value={quality} onChange={(e) => onQuality(e.target.value)}>
          {options.map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
