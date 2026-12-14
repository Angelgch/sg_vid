import { PLATFORMS } from "../lib/platforms.js";
import "./PlatformPicker.css";

export default function PlatformPicker({ value, onChange }) {
  return (
    <div className="platforms" role="radiogroup" aria-label="Plataforma">
      {PLATFORMS.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={value === p.id}
          className={"platforms__chip" + (value === p.id ? " is-active" : "")}
          onClick={() => onChange(p.id)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
