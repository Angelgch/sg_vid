import { useEffect, useState } from "react";

// Siempre abre en modo claro (ignora el tema del sistema y no recuerda nada).
// El botón cambia el tema solo mientras la página está abierta.
export function useTheme() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}