"use client";

import { useEffect, useState } from "react";

type ThemeMode = "dark" | "light";

const STORAGE_KEY = "skilltree-theme";

function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function getInitialTheme(): ThemeMode {
  if (typeof document === "undefined") return "dark";

  const domTheme = document.documentElement.dataset.theme;
  if (domTheme === "dark" || domTheme === "light") return domTheme;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // ignore
  }

  return "dark";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    // Ensure DOM is in sync even if the init script was blocked.
    applyTheme(theme);
  }, []);

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors (private mode, blocked, etc.)
    }
  }, [theme]);

  const nextLabel = theme === "dark" ? "Light" : "Dark";

  return (
    <button
      type="button"
      onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      aria-pressed={theme === "light"}
      title={`Switch to ${nextLabel} mode`}
      className="theme-toggle-btn fixed left-4 bottom-4 z-80 rounded-full border border-white/10 bg-black/30 backdrop-blur-md px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/80 hover:bg-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40"
    >
      {nextLabel} mode
    </button>
  );
}
