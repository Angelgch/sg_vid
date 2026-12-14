import { useEffect, useState } from "react";

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (systemDark() ? "dark" : "light"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("sg_theme", theme); } catch {}
  }, [theme]);

  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}
