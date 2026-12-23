import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryToTreeNode, getPoet, poetEra } from "@/lib/ganjoor";
import { CategoryTree } from "@/components/poet/category-tree";
import { ErrorState } from "@/components/states";

export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<"/poet/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const { poet } = await getPoet(Number(id));
    return { title: poet.nickname || poet.name || "شاعر" };
  } catch {
    return { title: "شاعر" };
  }
}

export default async function PoetPage({ params }: PageProps<"/poet/[id]">) {
  const { id } = await params;
  const poetId = Number(id);
  if (!Number.isFinite(poetId)) notFound();

  let data;
  try {
    data = await getPoet(poetId);
  } catch (err) {
    const is404 = err instanceof Error && "status" in err && (err as { status: number }).status === 404;
    if (is404) notFound();
    return <ErrorState title="شاعر نیامد" message="دریافت اطلاعات این شاعر ناکام ماند. دوباره تلاش کنید." />;
  }

  const { poet, cat } = data;
  const tree = categoryToTreeNode(cat);
  const bio = (poet.description ?? "").trim();
  const place = poet.birthPlace ? `زادهٔ ${poet.birthPlace}` : null;

  return (
    <div className="page-narrow">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="مسیر شاعر">
          <Link href="/poets">شاعران</Link>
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
