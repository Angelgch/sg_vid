import "./UrlInput.css";

export default function UrlInput({ value, onChange, onSubmit, placeholder, loading }) {
  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChange(text);
    } catch {
      /* el navegador bloqueó el portapapeles: el usuario puede pegar a mano */
    }
  }

  return (
    <form
      className="url"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label className="sr-only" htmlFor="url">Enlace del video</label>
      <input
        id="url"
        className="url__input"
        type="url"
        inputMode="url"
        autoComplete="off"
        spellCheck="false"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className="btn btn--ghost" onClick={paste}>Pegar</button>
      <button type="submit" className="btn" disabled={loading || !value.trim()}>
        {loading ? "Analizando…" : "Analizar"}
      </button>
    </form>
  );
}
