"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { clearHistory, getFavorites, getFavoritesServerSnapshot, getHistory, getHistoryServerSnapshot, onStoreChange, removeFavorite, type SavedPoem } from "@/lib/local-store";
import { poemReadHref } from "@/lib/ganjoor";
import { IslimiDivider } from "@/components/ornaments";
import { EmptyState } from "@/components/states";
import { Icon } from "@/components/icon";

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(timestamp));
}

function SavedCard({ entry, onRemove }: { entry: SavedPoem; onRemove?: (id: number) => void }) {
  return (
    <article className="favorite-item">
      <div className="favorite-content">
        <h3 className="favorite-title"><Link href={poemReadHref(entry.fullUrl, entry.id)} className="favorite-title">{entry.title}</Link></h3>
        <p className="favorite-poet">{entry.poetName}</p>
        {entry.snippet && <p className="favorite-snippet">{entry.snippet}</p>}
      </div>
      {onRemove && (
        <button type="button" onClick={() => onRemove(entry.id)} className="icon-button favorite-remove" aria-label={`برداشتن ${entry.title} از گنجینه`} title="برداشتن از گنجینه">
          <Icon name="heart" size={19} filled />
        </button>
      )}
    </article>
  );
}

export function FavoritesClient() {
  const favorites = useSyncExternalStore(onStoreChange, getFavorites, getFavoritesServerSnapshot);
  const history = useSyncExternalStore(onStoreChange, getHistory, getHistoryServerSnapshot);

  return (
    <div className="page-narrow">
      <header className="page-header">
        <p className="page-kicker">در همین دستگاه</p>
        <h1 className="page-title">گنجینهٔ من</h1>
        <p className="page-description">شعرها و لحظه‌های خوانده‌شده، بدون حساب کاربری.</p>
      </header>

      <section className="favorite-section" aria-labelledby="fav-heading">
        <div className="section-heading"><h2 id="fav-heading">نشان‌شده‌ها</h2><span className="section-note">{favorites.length} شعر</span></div>
        {favorites.length === 0 ? (
          <EmptyState title="هنوز چیزی نشان نکرده‌اید" message="در صفحهٔ هر شعر، دکمهٔ «افزودن به گنجینه» را بزنید تا اینجا بماند." />
        ) : (
          <ul className="favorite-grid">
            {favorites.map((favorite) => <li key={favorite.id}><SavedCard entry={favorite} onRemove={removeFavorite} /></li>)}
          </ul>
        )}
      </section>

      <IslimiDivider className="my-10" />

      <section className="favorite-section" aria-labelledby="history-heading">
        <div className="section-heading">
          <h2 id="history-heading">خوانده‌های اخیر</h2>
          {history.length > 0 && <button type="button" onClick={clearHistory} className="text-button history-clear">پاک کردن تاریخچه</button>}
        </div>
        {history.length === 0 ? (
          <p className="empty-history">هنوز شعری نخوانده‌اید؛ از <Link href="/poets">شاعران</Link> آغاز کنید.</p>
        ) : (
          <ul className="history-list">
            {history.map((entry) => (
              <li key={entry.id} className="history-item">
                <div className="history-content">
                  <Link href={poemReadHref(entry.fullUrl, entry.id)} className="history-title">{entry.title}</Link>
                  <p className="history-poet">{entry.poetName}</p>
                </div>
                <time className="history-date" dateTime={new Date(entry.readAt).toISOString()}>{formatDate(entry.readAt)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
