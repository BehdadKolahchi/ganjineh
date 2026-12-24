"use client";

import { useEffect, useState } from "react";
import { getCenturies, toFaDigits, type Century } from "@/lib/ganjoor";
import { PoetCard } from "@/components/poet/poet-card";
import { ErrorState } from "@/components/states";

export default function PoetsPage() {
  const [centuries, setCenturies] = useState<Century[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getCenturies()
      .then((result) => {
        if (active) setCenturies(result);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    setFailed(false);
    setAttempt((count) => count + 1);
  }

  if (failed) {
    return <ErrorState title="شاعران نیامدند" message="دریافت فهرست شاعران ناکام ماند. دوباره تلاش کنید." onRetry={retry} />;
  }

  if (!centuries) {
    return (
      <div>
        <header className="page-header page-header-row">
          <div>
            <p className="page-kicker">کتابخانه</p>
            <h1 className="page-title">شاعران</h1>
            <p className="page-description">شاعران را از برگزیدگان تا سده‌های دورتر بخوانید.</p>
          </div>
        </header>
        <ul className="poet-grid" aria-label="در حال بارگذاری شاعران">
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index} className="poet-item" aria-hidden="true">
              <article className="poet-card">
                <div className="poet-card-main">
                  <span className="skeleton block h-4 w-1/2" />
                  <span className="skeleton mt-2 block h-3 w-2/3" />
                </div>
                <div className="poet-bio">
                  <div className="skeleton h-3 w-full" />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const pinned = centuries.find((group) => group.id === 0)?.poets ?? [];
  const pinnedIds = new Set(pinned.map((poet) => poet.id));
  const groups = centuries
    .filter((group) => group.id !== 0 && group.poets && group.poets.length > 0)
    .map((group) => ({
      ...group,
      poets: group.poets!.filter((poet) => !pinnedIds.has(poet.id)),
    }))
    .filter((group) => group.poets!.length > 0);
  const total = pinned.length + groups.reduce((count, group) => count + group.poets!.length, 0);

  return (
    <div>
      <header className="page-header page-header-row">
        <div>
          <p className="page-kicker">کتابخانه</p>
          <h1 className="page-title">شاعران</h1>
          <p className="page-description">شاعران را از برگزیدگان تا سده‌های دورتر بخوانید.</p>
        </div>
        <p className="section-note fa-nums">{toFaDigits(total)} شاعر</p>
      </header>

      {pinned.length > 0 && (
        <section className="poet-section" aria-labelledby="pinned-heading">
          <div className="section-heading">
            <h2 id="pinned-heading">برگزیدگان</h2>
          </div>
          <ul className="poet-grid">
            {pinned.map((poet) => <PoetCard key={poet.id} poet={poet} />)}
          </ul>
        </section>
      )}

      {groups.map((group) => (
        <section key={group.id} className="poet-section" aria-labelledby={`century-${group.id}`}>
          <div className="section-heading">
            <h2 id={`century-${group.id}`}>{group.name}</h2>
            <span className="section-note fa-nums">{toFaDigits(group.poets!.length)} شاعر</span>
          </div>
          <ul className="poet-grid">
            {group.poets!.map((poet) => <PoetCard key={poet.id} poet={poet} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}
