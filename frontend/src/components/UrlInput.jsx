import PlatformBadge from "./PlatformBadge.jsx";
import "./UrlInput.css";

function BroomIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m16 22-1-4" />
      <path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
      <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
      <path d="m8 22 1-4" />
    </svg>
  );
}

export default function UrlInput({ value, onChange, onSubmit, onClear, platform, unsupported, loading, sweeping, canClear }) {
  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChange(text.trim());
    } catch {
      /* el navegador bloqueó el portapapeles: se puede pegar a mano con Ctrl+V */
    }
  }

  return (
    <form
      className={"url" + (sweeping ? " is-sweeping" : "")}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="url__field">
        <PlatformBadge platform={platform} unsupported={unsupported} />
        <label className="sr-only" htmlFor="url">Enlace del video</label>
        <input
          id="url"
          className="url__input"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          placeholder="Pega tu link aquí"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      <div className="url__actions">
        <button type="button" className="btn btn--ghost" onClick={paste}>Pegar</button>
        <button
          type="button"
          className="btn btn--ghost btn--icon url__clear"
          onClick={onClear}
          disabled={!canClear}
          aria-label="Limpiar todo"
          title="Limpiar"
        >
          <BroomIcon />
        </button>
        <button type="submit" className="btn" disabled={loading || !platform}>
          {loading ? "Analizando…" : "Analizar"}
        </button>
      </div>
    </form>
  );
}