"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { bookHref, getCat, poetHref, toFaDigits, type PoetComplete } from "@/lib/ganjoor";
import { CategoryPoems } from "@/components/poem/category-poems";
import { ErrorState } from "@/components/states";
import { Icon } from "@/components/icon";

function BookView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawId = searchParams.get("id");
  const catId = Number(rawId);
  const validId = Boolean(rawId) && Number.isFinite(catId) && catId > 0;
  const targetKey = validId ? String(catId) : "";

  const [result, setResult] = useState<{ key: string; data: PoetComplete } | null>(null);
  const [failed, setFailed] = useState<{ key: string; notFound: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!targetKey) return;
    let active = true;
    getCat(Number(targetKey), true)
      .then((data) => {
        if (active) setResult({ key: targetKey, data });
      })
      .catch((err) => {
        if (!active) return;
        const status = err instanceof Error && "status" in err ? (err as { status: number }).status : 0;
        setFailed({ key: targetKey, notFound: status === 404 });
      });
    return () => { active = false; };
  }, [targetKey, attempt]);

  const data = result?.key === targetKey ? result.data : null;
  const failure = failed?.key === targetKey ? failed : null;

  useEffect(() => {
    if (data) {
      const title = data.cat.title || "کتاب";
      document.title = `${title}، گنجینه`;
    }
  }, [data]);

  function retry() {
    setFailed(null);
    setAttempt((count) => count + 1);
  }

  if (!validId || failure?.notFound) {
    return (
      <div className="page-narrow">
        <ErrorState title="این کتاب پیدا نشد" message="شناسهٔ کتاب درست نیست یا این بخش در گنجینه نیست." retryLabel="رفتن به شاعران" onRetry={() => router.push("/poets/")} />
      </div>
    );
  }

  if (failure) {
    return (
      <div className="page-narrow">
        <ErrorState title="کتاب نیامد" message="دریافت این بخش ناکام ماند. دوباره تلاش کنید." onRetry={retry} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-narrow" aria-hidden="true">
        <header className="page-header">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-3 h-8 w-48" />
          <div className="skeleton mt-3 h-4 w-40" />
        </header>
        <div className="space-y-3">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-4/5" />
          <div className="skeleton h-4 w-3/4" />
        </div>
      </div>
    );
  }

  const { poet, cat } = data;
  const ancestors = cat.ancestors ?? [];
  const children = cat.children ?? [];
  const poems = cat.poems ?? [];

  return (
    <div className="page-narrow">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="مسیر کتاب">
          <Link href={poetHref(poet.id)}>{ancestors[0]?.title ?? poet.nickname ?? poet.name}</Link>
          {ancestors.slice(1).map((ancestor) => (
            <span key={ancestor.id} className="contents">
              <span className="breadcrumb-separator" aria-hidden="true">/</span>
              <Link href={bookHref(ancestor.id)}>{ancestor.title}</Link>
            </span>
          ))}
          {cat.id !== ancestors.at(-1)?.id && (
            <><span className="breadcrumb-separator" aria-hidden="true">/</span><span>{cat.title}</span></>
          )}
        </nav>
        <h1 className="page-title">{cat.title}</h1>
        <p className="page-description">
          {poet.nickname || poet.name}
          {poems.length > 0 && <span className="fa-nums">، {toFaDigits(poems.length)} شعر</span>}
        </p>
      </header>

      {(cat.description ?? "").trim() && (
        <section className="prose-section"><p>{cat.description}</p></section>
      )}

      {children.length > 0 && (
        <section className="prose-section" aria-labelledby="sections-heading">
          <h2 id="sections-heading">بخش‌ها</h2>
          <ul className="book-sections">
            {children.map((child) => (
              <li key={child.id}>
                <Link href={bookHref(child.id)} className="book-section-link">
                  <span>{child.title}</span>
                  <Icon name="chevron" size={15} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {poems.length > 0 && (
        <section className="prose-section" aria-labelledby="poems-heading">
          <div className="section-heading">
            <h2 id="poems-heading">شعرها</h2>
            <span className="section-note fa-nums">{toFaDigits(poems.length)} شعر</span>
          </div>
          <CategoryPoems poems={poems} categoryFullUrl={cat.fullUrl} />
        </section>
      )}

      {children.length === 0 && poems.length === 0 && (
        <p className="empty-history">این بخش هنوز شعری در دسترس ندارد.</p>
      )}

      {(cat.next || cat.previous) && (
        <nav className="poem-navigation" aria-label="کتاب‌های همسایه">
          {cat.previous ? (
            <Link href={bookHref(cat.previous.id)} className="poem-nav-link">
              <span className="poem-nav-direction"><Icon name="previous" size={14} />کتاب پیشین</span>
              {cat.previous.title}
            </Link>
          ) : <span />}
          {cat.next ? (
            <Link href={bookHref(cat.next.id)} className="poem-nav-link poem-nav-link-next">
              <span className="poem-nav-direction">کتاب پسین<Icon name="next" size={14} /></span>
              {cat.next.title}
            </Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="page-narrow"><div className="skeleton h-8 w-48" /><div className="skeleton mt-4 h-4 w-64" /></div>}>
      <BookView />
    </Suspense>
  );
}
