"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCenturies, firstCouplet, getPoemByUrl, poemReadHref, poetEra, poetHref, type Poem, type Poet } from "@/lib/ganjoor";
import { ErrorState } from "@/components/states";
import { Icon } from "@/components/icon";

export default function HomePage() {
  const [pinned, setPinned] = useState<Poet[]>([]);
  const [featured, setFeatured] = useState<Poem | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getCenturies(), getPoemByUrl("/hafez/ghazal/sh1")])
      .then(([centuries, poem]) => {
        if (!active) return;
        setPinned(centuries[0]?.poets ?? []);
        setFeatured(poem);
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setLoadFailed(false);
    setAttempt((count) => count + 1);
  }

  const couplet = featured ? firstCouplet(featured) : null;

  return (
    <div>
      <section className="home-hero" aria-labelledby="home-title">
        <div>
          <p className="home-kicker">کتابخانهٔ شعر پارسی</p>
          <h1 id="home-title" className="home-title">گنجینه</h1>
          <p className="home-description">
            دیوان‌ها را بگشایید، در شعرها بگردید و لحظه‌ای را برای خواندن نگه دارید.
          </p>
          <div className="home-actions">
            <Link href="/poets/" className="button-primary">
              ورود به کتابخانه
              <Icon name="book" size={18} />
            </Link>
            <Link href="/faal/" className="button-secondary">گرفتن فال حافظ</Link>
          </div>
        </div>

        {featured && couplet ? (
          <article className="featured-poem" aria-label="شعری برای شروع خواندن">
            <p className="featured-label">حافظ، برای آغاز</p>
            <div className="featured-verses">
              {couplet.lines.map((line, index) => <p key={index}>{line}</p>)}
            </div>
            {couplet.summary && <p className="featured-summary">{couplet.summary}</p>}
            <Link href={poemReadHref(featured.fullUrl ?? "/hafez/ghazal/sh1", featured.id)} className="featured-link">
              خواندن غزل
              <Icon name="next" size={15} className="inline-block me-1" />
            </Link>
          </article>
        ) : (
          <div className="featured-poem" aria-hidden="true">
            <div className="skeleton mx-auto h-4 w-2/3" />
            <div className="skeleton mx-auto mt-4 h-4 w-1/2" />
          </div>
        )}
      </section>

      <section className="home-section" aria-labelledby="pinned-heading">
        <div className="section-heading">
          <h2 id="pinned-heading">شاعران برگزیده</h2>
          <Link href="/poets/" className="section-note">دیدن همهٔ شاعران</Link>
        </div>
        {loadFailed ? (
          <ErrorState title="فهرست شاعران نیامد" message="دریافت برگزیدگان ناکام ماند. دوباره تلاش کنید." onRetry={retry} />
        ) : pinned.length === 0 ? (
          <ul className="pinned-poets" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <li key={item} className="pinned-poet"><div className="skeleton h-4 w-3/4" /></li>
            ))}
          </ul>
        ) : (
          <ul className="pinned-poets">
            {pinned.map((poet) => (
              <li key={poet.id}>
                <Link href={poetHref(poet.id)} className="pinned-poet">
                  <span className="pinned-poet-name">{poet.nickname || poet.name}</span>
                  <span className="pinned-poet-era fa-nums">{poetEra(poet)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
