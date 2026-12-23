"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

type Theme = "parchment" | "night";

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: "parchment",
  toggle: () => {},
});

const KEY = "ganjineh:theme";
const listeners = new Set<() => void>();

function notifyThemeChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) callback();
  };
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    media.removeEventListener("change", callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Theme {
  const stored = window.localStorage.getItem(KEY);
  if (stored === "night" || stored === "parchment") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "night"
    : "parchment";
}

function getServerSnapshot(): Theme {
  return "parchment";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-night", theme === "night");
  }, [theme]);

  const toggle = useCallback(() => {
    const current = getSnapshot();
    const next = current === "night" ? "parchment" : "night";
    window.localStorage.setItem(KEY, next);
    document.documentElement.classList.toggle("theme-night", next === "night");
    notifyThemeChange();
  }, []);

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
