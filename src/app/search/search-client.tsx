"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getCenturies, poemRefHref, searchPoems, toFaDigits, type Poem, type Paging, type Poet } from "@/lib/ganjoor";
import { EmptyState, ErrorState, VerseSkeleton } from "@/components/states";
import { Icon } from "@/components/icon";

interface SearchResponse {
  poems: Poem[];
  paging: Paging | null;
}

interface SearchCriteria {
  term: string;
  poetId: number;
  type: number;
}

const TEXT_TYPES = [
  { value: 7, label: "همهٔ انواع" },
  { value: 1, label: "شعر سنتی" },
  { value: 2, label: "نثر" },
  { value: 4, label: "شعر نو" },
] as const;

export function SearchClient() {
  const [poets, setPoets] = useState<Poet[]>([]);
  const [term, setTerm] = useState("");
  const [poetId, setPoetId] = useState(0);
  const [type, setType] = useState(7);
  const [submitted, setSubmitted] = useState<SearchCriteria | null>(null);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getCenturies()
      .then((centuries) => {
        if (!active) return;
        const poetMap = new Map<number, Poet>();
        for (const group of centuries) {
          for (const poet of group.poets ?? []) poetMap.set(poet.id, poet);
        }
        setPoets([...poetMap.values()]);
      })
      .catch(() => {
        // The form still works without the poet filter when the directory is unavailable.
      });
    return () => { active = false; };
  }, []);

  const runSearch = useCallback(async (criteria: SearchCriteria, requestedPage: number) => {
    if (!criteria.term.trim()) return;
    setLoading(true);
    setError(false);
    try {
      const data = await searchPoems({
        term: criteria.term,
        page: requestedPage,
        pageSize: 10,
        poetId: criteria.poetId,
        type: criteria.type,
      });
      setResult(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const criteria = { term: term.trim(), poetId, type };
    setPage(1);
    if (!criteria.term) {
      setSubmitted(null);
      setResult(null);
      return;
    }
    setSubmitted(criteria);
    void runSearch(criteria, 1);
  }

  function goToPage(nextPage: number) {
    if (!submitted) return;
    setPage(nextPage);
    void runSearch(submitted, nextPage);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearFilters() {
    setTerm("");
    setPoetId(0);
    setType(7);
    setSubmitted(null);
    setResult(null);
    setPage(1);
    setError(false);
    inputRef.current?.focus();
  }

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const paging = result?.paging;
  const poems = result?.poems ?? [];
  const hasFilters = poetId > 0 || type !== 7;
  const submittedHasFilters = submitted ? submitted.poetId > 0 || submitted.type !== 7 : false;

  return (
    <div className="page-narrow">
      <header className="page-header">
        <p className="page-kicker">در میان دیوان‌ها</p>
        <h1 className="page-title">جست‌وجو</h1>
        <p className="page-description">یک واژه بدهید، سپس شاعر یا نوع متن را برای محدود کردن نتایج برگزینید.</p>
      </header>

      <form onSubmit={submit} className="search-form" role="search">
        <div className="search-input-row">
          <input
            ref={inputRef}
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="مثلاً: عشق، بهار، یار..."
            className="search-input"
            aria-label="واژهٔ جست‌وجو"
          />
          <button type="submit" className="button-primary">
            <Icon name="search" size={18} />
            بگرد
          </button>
        </div>

        <fieldset className="filter-panel">
          <legend>فیلترها</legend>
          <div className="filter-grid">
            <label htmlFor="search-poet" className="filter-field">
              <span>شاعر</span>
              <select id="search-poet" name="poetId" value={poetId} onChange={(event) => setPoetId(Number(event.target.value))} className="filter-select">
                <option value={0}>همهٔ شاعران</option>
                {poets.map((poet) => (
                  <option key={poet.id} value={poet.id}>{poet.nickname || poet.name || `شاعر ${poet.id}`}</option>
                ))}
              </select>
            </label>
            <label htmlFor="search-type" className="filter-field">
              <span>نوع متن</span>
              <select id="search-type" name="type" value={type} onChange={(event) => setType(Number(event.target.value))} className="filter-select">
                {TEXT_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
          </div>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="text-button filter-clear">پاک کردن فیلترها</button>
          )}
        </fieldset>
      </form>

      {submitted && (
        <div ref={resultsRef} className="prose-section">
          {loading && (
            <div>
              <p className="results-meta">در حال جست‌وجو...</p>
              <VerseSkeleton lines={3} />
            </div>
          )}

          {!loading && error && (
            <ErrorState title="جست‌وجو ناکام ماند" message="شاید شبکه در دسترس نیست. دوباره تلاش کنید." onRetry={() => void runSearch(submitted, page)} />
          )}

          {!loading && !error && poems.length === 0 && (
            <EmptyState
              title="چیزی یافت نشد"
              message={`برای «${submitted.term}»${submittedHasFilters ? " با این فیلترها" : ""} شعری پیدا نکردم. واژه یا فیلتر دیگری بیازمایید.`}
            />
          )}

          {!loading && !error && poems.length > 0 && (
            <>
              <p className="results-meta fa-nums">
                {toFaDigits(paging?.totalCount ?? poems.length)} نتیجه
                {paging && paging.totalPages > 1 ? `، صفحهٔ ${toFaDigits(paging.currentPage)} از ${toFaDigits(paging.totalPages)}` : ""}
              </p>
              <ul className="search-result-list">
                {poems.map((poem) => <li key={poem.id}><SearchHit poem={poem} term={submitted.term} /></li>)}
              </ul>
              {paging && paging.totalPages > 1 && (
                <nav className="pagination" aria-label="صفحه‌های نتیجه">
                  <button type="button" disabled={!paging.hasPreviousPage} onClick={() => goToPage(page - 1)} className="button-secondary">
                    <Icon name="previous" size={16} />پیشین
                  </button>
                  <span className="fa-nums">{toFaDigits(page)} / {toFaDigits(paging.totalPages)}</span>
                  <button type="button" disabled={!paging.hasNextPage} onClick={() => goToPage(page + 1)} className="button-secondary">
                    پسین<Icon name="next" size={16} />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SearchHit({ poem, term }: { poem: Poem; term: string }) {
  const lines = (poem.plainText ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const matchIdx = lines.findIndex((line) => line.includes(term));
  const start = Math.max(0, matchIdx === -1 ? 0 : matchIdx - 1);
  const context = lines.slice(start, start + 4);
  const href = poemRefHref(poem, poem.category?.cat?.fullUrl);

  const highlight = (line: string) => {
    const idx = line.indexOf(term);
    if (idx === -1) return line;
    return <>{line.slice(0, idx)}<mark>{line.slice(idx, idx + term.length)}</mark>{line.slice(idx + term.length)}</>;
  };

  const poetName = poem.category?.poet?.name ?? poem.fullTitle?.split(" » ")[0] ?? "";

  return (
    <article className="search-result">
      <h2 className="result-title"><Link href={href}>{poem.title || "بینام"}</Link></h2>
      <p className="result-poet">{poetName}</p>
      <blockquote className="result-context">
        {context.map((line, index) => (
          <p key={index} className={line.includes(term) ? "is-match" : ""}>{highlight(line)}</p>
        ))}
      </blockquote>
    </article>
  );
}
