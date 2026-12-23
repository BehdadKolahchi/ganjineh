"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { firstCouplet, poemReadHref, type Poem } from "@/lib/ganjoor";
import { ErrorState, VerseSkeleton } from "@/components/states";
import { Icon } from "@/components/icon";

type Source = "hafez" | "any";

interface FaalState {
  poem: Poem | null;
  loading: boolean;
  error: boolean;
  draw: number;
}

async function fetchFaal(source: Source): Promise<Poem> {
  const res = await fetch(`/api/faal?source=${source}`);
  if (!res.ok) throw new Error(String(res.status));
  return res.json() as Promise<Poem>;
}

export function FaalClient() {
  const [source, setSource] = useState<Source>("hafez");
  const [state, setState] = useState<FaalState>({ poem: null, loading: true, error: false, draw: 0 });

  useEffect(() => {
    let active = true;
    fetchFaal("hafez")
      .then((poem) => {
        if (active) setState((current) => ({ poem, loading: false, error: false, draw: current.draw + 1 }));
      })
      .catch(() => {
        if (active) setState((current) => ({ ...current, loading: false, error: true }));
      });
    return () => { active = false; };
  }, []);

  const drawFaal = useCallback(async (requestedSource: Source) => {
    setState((current) => ({ ...current, loading: true, error: false, draw: current.draw + 1 }));
    try {
      const poem = await fetchFaal(requestedSource);
      setState((current) => ({ poem, loading: false, error: false, draw: current.draw }));
    } catch {
      setState((current) => ({ ...current, loading: false, error: true }));
    }
  }, []);

  const poem = state.poem;
  const couplet = poem ? firstCouplet(poem) : { lines: [], summary: null };
  const poetName = poem?.category?.poet?.name ?? "";

  return (
    <div className="faal-page">
      <header className="page-header faal-header">
        <Icon name="star" size={26} className="mx-auto mb-3 text-gold" />
        <h1 className="page-title">فال</h1>
        <p className="page-description">نیت کنید، سپس بیت را بخوانید.</p>
      </header>

      <div className="faal-card" aria-live="polite" aria-busy={state.loading}>
        {state.loading && <VerseSkeleton lines={2} />}
        {state.error && !state.loading && (
          <ErrorState title="فال نگشود" message="دریافت بیت ناکام ماند. دوباره تلاش کنید." onRetry={() => void drawFaal(source)} />
        )}
        {!state.loading && !state.error && poem && (
          <div className="faal-verses">
            {couplet.lines.map((line, index) => <p key={index}>{line}</p>)}
            {couplet.summary && <p className="featured-summary">{couplet.summary}</p>}
            <p className="faal-meta">{poetName || poem.fullTitle?.split(" » ")[0]}، {poem.title}</p>
            <Link href={poemReadHref(poem.fullUrl, poem.id)} className="faal-link">
              خواندن تمام شعر<Icon name="next" size={15} className="inline-block me-1" />
            </Link>
          </div>
        )}
      </div>

      <div className="faal-controls">
        <button type="button" onClick={() => void drawFaal(source)} disabled={state.loading} className="button-primary">
          <Icon name="retry" size={17} />
          {state.loading ? "در حال گشودن فال..." : "فال دیگر بگیر"}
        </button>
        <div className="source-switch" role="group" aria-label="منبع فال">
          <button type="button" disabled={state.loading} onClick={() => { setSource("hafez"); void drawFaal("hafez"); }} className={`source-button ${source === "hafez" ? "is-selected" : ""}`} aria-pressed={source === "hafez"}>از حافظ</button>
          <span className="source-divider" aria-hidden="true">/</span>
          <button type="button" disabled={state.loading} onClick={() => { setSource("any"); void drawFaal("any"); }} className={`source-button ${source === "any" ? "is-selected" : ""}`} aria-pressed={source === "any"}>از سراسر کتابخانه</button>
        </div>
      </div>
    </div>
  );
}
