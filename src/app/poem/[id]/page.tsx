import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPoemById, poemReadHref } from "@/lib/ganjoor";
import { VerseBody } from "@/components/poem/verse-body";
import { ReaderActions } from "@/components/poem/reader-actions";
import { PoemHeader } from "@/components/poem/poem-header";
import { PoemNavigation } from "@/components/poem/poem-navigation";
import { ErrorState } from "@/components/states";

export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<"/poem/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const poem = await getPoemById(Number(id));
    return {
      title: poem.fullTitle || poem.title || "شعر",
      description: (poem.plainText ?? "").slice(0, 150),
    };
  } catch {
    return { title: "شعر" };
  }
}

export default async function PoemPage({ params }: PageProps<"/poem/[id]">) {
  const { id } = await params;
  const poemId = Number(id);
  if (!Number.isFinite(poemId)) notFound();

  let poem;
  try {
    poem = await getPoemById(poemId);
  } catch (err) {
    const is404 = err instanceof Error && "status" in err && (err as { status: number }).status === 404;
    if (is404) notFound();
    return <ErrorState title="شعر نیامد" message="دریافت این شعر ناکام ماند. دوباره تلاش کنید." />;
  }

  if (poem.fullUrl) redirect(poemReadHref(poem.fullUrl, poem.id));

  const poet = poem.category?.poet;
  const snippet = (poem.plainText ?? "").split(/\r?\n/)[0]?.slice(0, 120) ?? "";

  return (
    <article className="page-narrow">
      <PoemHeader poem={poem} />
      <VerseBody poem={poem} />
      <ReaderActions entry={{ id: poem.id, title: poem.title || "بینام", poetName: poet?.nickname || poet?.name || "", fullUrl: "", snippet }} />
      <PoemNavigation poem={poem} categoryFullUrl={poem.category?.cat?.fullUrl ?? null} />
    </article>
  );
}
