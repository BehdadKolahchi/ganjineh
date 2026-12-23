/**
 * Favorites and reading history, persisted in localStorage. No auth —
 * this is a personal, device-local reading room.
 */

"use client";

export interface SavedPoem {
  id: number;
  title: string;
  poetName: string;
  fullUrl: string;
  snippet: string;
  savedAt: number;
}

export interface HistoryEntry {
  id: number;
  title: string;
  poetName: string;
  fullUrl: string;
  snippet: string;
  readAt: number;
}

const FAV_KEY = "ganjineh:favorites";
const HISTORY_KEY = "ganjineh:history";
const HISTORY_LIMIT = 100;
const EMPTY_FAVORITES: SavedPoem[] = [];
const EMPTY_HISTORY: HistoryEntry[] = [];

let favoritesRaw: string | null = null;
let historyRaw: string | null = null;
let favoritesCache = EMPTY_FAVORITES;
let historyCache = EMPTY_HISTORY;

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("ganjineh:store", { detail: key }));
  } catch {
    // Storage full or unavailable — fail quietly, the reading continues.
  }
}

/** Stable snapshots for useSyncExternalStore; re-read only when storage changes. */
export function getFavorites(): SavedPoem[] {
  if (typeof window === "undefined") return EMPTY_FAVORITES;
  const raw = window.localStorage.getItem(FAV_KEY);
  if (raw !== favoritesRaw) {
    favoritesRaw = raw;
    favoritesCache = read<SavedPoem>(FAV_KEY).sort((a, b) => b.savedAt - a.savedAt);
  }
  return favoritesCache;
}

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  const raw = window.localStorage.getItem(HISTORY_KEY);
  if (raw !== historyRaw) {
    historyRaw = raw;
    historyCache = read<HistoryEntry>(HISTORY_KEY).sort((a, b) => b.readAt - a.readAt);
  }
  return historyCache;
}

export function getFavoritesServerSnapshot(): SavedPoem[] {
  return EMPTY_FAVORITES;
}

export function getHistoryServerSnapshot(): HistoryEntry[] {
  return EMPTY_HISTORY;
}

export function isFavorite(poemId: number): boolean {
  return getFavorites().some((f) => f.id === poemId);
}

export function toggleFavorite(entry: Omit<SavedPoem, "savedAt">): boolean {
  const favorites = getFavorites();
  const exists = favorites.some((f) => f.id === entry.id);
  const next = exists
    ? favorites.filter((f) => f.id !== entry.id)
    : [{ ...entry, savedAt: Date.now() }, ...favorites];
  write(FAV_KEY, next);
  return !exists;
}

export function recordVisit(entry: Omit<HistoryEntry, "readAt">): void {
  const history = getHistory().filter((h) => h.id !== entry.id);
  history.unshift({ ...entry, readAt: Date.now() });
  write(HISTORY_KEY, history.slice(0, HISTORY_LIMIT));
}

export function clearHistory(): void {
  write(HISTORY_KEY, []);
}

export function removeFavorite(poemId: number): void {
  write(
    FAV_KEY,
    getFavorites().filter((f) => f.id !== poemId),
  );
}

/** Subscribe to any ganjineh store change; returns an unsubscribe function. */
export function onStoreChange(listener: () => void): () => void {
  const handler = () => listener();
  window.addEventListener("ganjineh:store", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("ganjineh:store", handler);
    window.removeEventListener("storage", handler);
  };
}
