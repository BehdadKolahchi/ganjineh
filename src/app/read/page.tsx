"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getPoemById, getPoemByUrl, poemReadHref, plainLines, toFaDigits, type Poem } from "@/lib/ganjoor";
import { VerseBody } from "@/components/poem/verse-body";
import { ReaderActions } from "@/components/poem/reader-actions";
import { PoemHeader } from "@/components/poem/poem-header";
import { PoemNavigation } from "@/components/poem/poem-navigation";
import { ErrorState, VerseSkeleton } from "@/components/states";

function ReadView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawUrl = searchParams.get("url");
  const rawId = searchParams.get("id");

  const urlParts = rawUrl ? rawUrl.split("/").filter(Boolean) : [];
  const fullUrl = urlParts.length > 0 ? `/${urlParts.join("/")}` : null;
  const poemId = rawId ? Number(rawId) : NaN;
  const validId = Boolean(rawId) && Number.isFinite(poemId) && poemId > 0;
  const targetKey = fullUrl ? `url:${fullUrl}` : validId ? `id:${poemId}` : "";

  const [result, setResult] = useState<{ key: string; poem: Poem } | null>(null);
  const [failed, setFailed] = useState<{ key: string; notFound: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!targetKey) return;
    let active = true;
    const request = targetKey.startsWith("url:")
      ? getPoemByUrl(targetKey.slice(4))
      : getPoemById(Number(targetKey.slice(3)));
    request
      .then((poem) => {
        if (active) setResult({ key: targetKey, poem });
      })
      .catch((err) => {
        if (!active) return;
        const status = err instanceof Error && "status" in err ? (err as { status: number }).status : 0;
        setFailed({ key: targetKey, notFound: status === 404 });
      });
    return () => { active = false; };
  }, [targetKey, attempt]);

  const poem = result?.key === targetKey ? result.poem : null;
  const failure = failed?.key === targetKey ? failed : null;

  useEffect(() => {
    if (poem) {
      const title = poem.fullTitle || poem.title || "شعر";
      document.title = `${title}، گنجینه`;
    }
  }, [poem]);

  function retry() {
    setFailed(null);
    setAttempt((count) => count + 1);
  }

  if (!targetKey) {
    return (
      <div className="page-narrow">
        <ErrorState title="شعری برگزیده نشده" message="نشانی این شعر کامل نیست. از فهرست شاعران شعری را برگزینید." retryLabel="رفتن به شاعران" onRetry={() => router.push("/poets/")} />
      </div>
    );
  }

  if (failure?.notFound) {
    return (
      <div className="page-narrow">
        <ErrorState title="این شعر پیدا نشد" message="نشانی شعر درست نیست یا این شعر از گنجور برداشته شده است." retryLabel="رفتن به شاعران" onRetry={() => router.push("/poets/")} />
      </div>
    );
  }

  if (failure) {
    return (
      <div className="page-narrow">
        <ErrorState title="شعر نیامد" message="دریافت این شعر ناکام ماند. دوباره تلاش کنید." onRetry={retry} />
      </div>
    );
  }

  if (!poem) {
    return (
      <article className="page-narrow">
        <header className="poem-header" aria-hidden="true">
          <div className="skeleton h-3 w-40" />
          <div className="skeleton mt-3 h-8 w-52" />
          <div className="skeleton mt-3 h-4 w-28" />
        </header>
        <VerseSkeleton lines={5} />
      </article>
    );
  }

  const poet = poem.category?.poet;
  const lines = plainLines(poem);
  const canonicalHref = poemReadHref(poem.fullUrl, poem.id);

  return (
    <article className="page-narrow">
      <PoemHeader poem={poem} />
      <VerseBody poem={poem} />
      {lines.length > 0 && <p className="results-meta fa-nums">{toFaDigits(lines.length)} مصراع</p>}
      <ReaderActions
        entry={{
          id: poem.id,
          title: poem.title || "بینام",
          poetName: poet?.nickname || poet?.name || "",
          fullUrl: poem.fullUrl ?? fullUrl ?? "",
          snippet: lines[0]?.slice(0, 120) ?? "",
        }}
      />
      <PoemNavigation poem={poem} categoryFullUrl={poem.category?.cat?.fullUrl ?? null} />
      {poem.fullUrl && (
        <p className="permalink"><Link href={canonicalHref}>نشانی ثابت این شعر</Link></p>
      )}
    </article>
  );
}

export default function ReadPage() {
  return (
    <Suspense fallback={<div className="page-narrow"><VerseSkeleton lines={5} /></div>}>
      <ReadView />
    </Suspense>
  );
}
