"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { categoryToTreeNode, getPoet, poetEra, type PoetComplete } from "@/lib/ganjoor";
import { CategoryTree } from "@/components/poet/category-tree";
import { ErrorState } from "@/components/states";

function PoetView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawId = searchParams.get("id");
  const poetId = Number(rawId);
  const validId = Boolean(rawId) && Number.isFinite(poetId) && poetId > 0;
  const targetKey = validId ? String(poetId) : "";

  const [result, setResult] = useState<{ key: string; data: PoetComplete } | null>(null);
  const [failed, setFailed] = useState<{ key: string; notFound: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!targetKey) return;
    let active = true;
    getPoet(Number(targetKey))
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
      const poet = data.poet;
      document.title = `${poet.nickname || poet.name || "شاعر"}، گنجینه`;
    }
  }, [data]);

  function retry() {
    setFailed(null);
    setAttempt((count) => count + 1);
  }

  if (!validId) {
    return (
      <div className="page-narrow">
        <ErrorState title="این شاعر پیدا نشد" message="شناسهٔ شاعر درست نیست یا او در گنجینه نیست." retryLabel="رفتن به شاعران" onRetry={() => router.push("/poets/")} />
      </div>
    );
  }

  if (failure?.notFound) {
    return (
      <div className="page-narrow">
        <ErrorState title="این شاعر پیدا نشد" message="شناسهٔ شاعر درست نیست یا او در گنجینه نیست." retryLabel="رفتن به شاعران" onRetry={() => router.push("/poets/")} />
      </div>
    );
  }

  if (failure) {
    return (
      <div className="page-narrow">
        <ErrorState title="شاعر نیامد" message="دریافت اطلاعات این شاعر ناکام ماند. دوباره تلاش کنید." onRetry={retry} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-narrow" aria-hidden="true">
        <header className="page-header">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-3 h-8 w-48" />
          <div className="skeleton mt-3 h-4 w-64" />
        </header>
        <div className="space-y-3">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
        </div>
      </div>
    );
  }

  const { poet, cat } = data;
  const tree = categoryToTreeNode(cat);
  const bio = (poet.description ?? "").trim();
  const place = poet.birthPlace ? `زادهٔ ${poet.birthPlace}` : null;

  return (
    <div className="page-narrow">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="مسیر شاعر">
          <Link href="/poets/">شاعران</Link>
          <span className="breadcrumb-separator" aria-hidden="true">/</span>
          <span>{poet.nickname || poet.name}</span>
        </nav>
        <h1 className="page-title">{poet.nickname || poet.name}</h1>
        <p className="page-description">
          {poetEra(poet)}
          {place ? `، ${place}` : ""}
          {poet.deathPlace && poet.deathPlace !== poet.birthPlace ? `، درگذشتهٔ ${poet.deathPlace}` : ""}
        </p>
      </header>

      {bio && (
        <section className="prose-section" aria-labelledby="bio-heading">
          <h2 id="bio-heading">از زندگی</h2>
          <p>{bio}</p>
        </section>
      )}

      <section className="prose-section" aria-labelledby="works-heading">
        <div className="section-heading">
          <h2 id="works-heading">کتاب‌ها و بخش‌ها</h2>
          <span className="section-note">بخش‌ها را بگشایید</span>
        </div>
        <div className="category-tree-shell">
          <ul className="category-tree"><CategoryTree node={tree} /></ul>
        </div>
      </section>
    </div>
  );
}

export default function PoetPage() {
  return (
    <Suspense fallback={<div className="page-narrow"><div className="skeleton h-8 w-48" /><div className="skeleton mt-4 h-4 w-64" /></div>}>
      <PoetView />
    </Suspense>
  );
}
