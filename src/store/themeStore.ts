"use client";

import { create } from "zustand";

type Theme = "dark" | "light";

interface ThemeState {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

/** Persisted theme preference. Defaults to dark. */
export const useThemeStore = create<ThemeState>((set) => ({
  theme: "dark",

  toggle: () =>
    set((s) => {
      const next = s.theme === "dark" ? "light" : "dark";
      localStorage.setItem("chm-theme", next);
      applyTheme(next);
      return { theme: next };
    }),

  setTheme: (theme) => {
    localStorage.setItem("chm-theme", theme);
    applyTheme(theme);
    set({ theme });
  },
}));

/** Apply theme to <html> so Tailwind's dark: class works. */
function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

/** Call once on app boot to hydrate the stored theme. */
export function hydrateTheme() {
  const stored = localStorage.getItem("chm-theme") as Theme | null;
  const theme = stored === "light" ? "light" : "dark";
  applyTheme(theme);
  useThemeStore.setState({ theme });
}
