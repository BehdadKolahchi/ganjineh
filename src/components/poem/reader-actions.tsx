"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getFavorites, onStoreChange, recordVisit, toggleFavorite, type SavedPoem } from "@/lib/local-store";
import { Icon } from "@/components/icon";

function getFavoriteSnapshot(poemId: number) {
  return getFavorites().some((favorite) => favorite.id === poemId);
}

export function ReaderActions({ entry }: { entry: Omit<SavedPoem, "savedAt"> }) {
  const favorite = useSyncExternalStore(
    onStoreChange,
    () => getFavoriteSnapshot(entry.id),
    () => false,
  );

  useEffect(() => {
    recordVisit(entry);
    // Record once when the poem changes; the entry is intentionally excluded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id]);

  return (
    <div className="reader-actions">
      <button
        type="button"
        onClick={() => toggleFavorite(entry)}
        className={`reader-action ${favorite ? "is-saved" : ""}`}
        aria-pressed={favorite}
        title={favorite ? "برداشتن از گنجینه" : "افزودن به گنجینه"}
      >
        <Icon name="heart" size={18} filled={favorite} />
        {favorite ? "در گنجینهٔ شماست" : "افزودن به گنجینه"}
      </button>
    </div>
  );
}
