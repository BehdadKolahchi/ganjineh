import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPoemByUrl, poemReadHref, plainLines, toFaDigits, type Poem } from "@/lib/ganjoor";
import { VerseBody } from "@/components/poem/verse-body";
import { ReaderActions } from "@/components/poem/reader-actions";
import { PoemHeader } from "@/components/poem/poem-header";
import { PoemNavigation } from "@/components/poem/poem-navigation";
import { ErrorState } from "@/components/states";

export const revalidate = 86400;

function partsToApiUrl(parts: string[]): string {
  return "/" + parts.map(decodeURIComponent).join("/");
}

export async function generateMetadata({ params }: PageProps<"/read/[...path]">): Promise<Metadata> {
  const { path } = await params;
  try {
    const poem = await getPoemByUrl(partsToApiUrl(path));
    return {
      title: poem.fullTitle || poem.title || "شعر",
      description: (poem.plainText ?? "").slice(0, 150),
    };
  } catch {
    return { title: "شعر" };
  }
}

export default async function ReadPage({ params }: PageProps<"/read/[...path]">) {
  const { path } = await params;
  const fullUrl = partsToApiUrl(path);

  let poem: Poem;
  try {
    poem = await getPoemByUrl(fullUrl);
  } catch (err) {
    const is404 = err instanceof Error && "status" in err && (err as { status: number }).status === 404;
    if (is404) notFound();
    return <ErrorState title="شعر نیامد" message="دریافت این شعر ناکام ماند. دوباره تلاش کنید." />;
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
          fullUrl: poem.fullUrl ?? fullUrl,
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
