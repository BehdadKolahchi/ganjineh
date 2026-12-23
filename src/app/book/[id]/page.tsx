import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCat, toFaDigits } from "@/lib/ganjoor";
import { CategoryPoems } from "@/components/poem/category-poems";
import { ErrorState } from "@/components/states";
import { Icon } from "@/components/icon";

export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<"/book/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const { cat } = await getCat(Number(id), false);
    return { title: cat.title || "کتاب" };
  } catch {
    return { title: "کتاب" };
  }
}

export default async function BookPage({ params }: PageProps<"/book/[id]">) {
  const { id } = await params;
  const catId = Number(id);
  if (!Number.isFinite(catId)) notFound();

  let data;
  try {
    data = await getCat(catId, true);
  } catch (err) {
    const is404 = err instanceof Error && "status" in err && (err as { status: number }).status === 404;
    if (is404) notFound();
    return <ErrorState title="کتاب نیامد" message="دریافت این بخش ناکام ماند. دوباره تلاش کنید." />;
  }

  const { poet, cat } = data;
  const ancestors = cat.ancestors ?? [];
  const children = cat.children ?? [];
  const poems = cat.poems ?? [];

  return (
    <div className="page-narrow">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="مسیر کتاب">
          <Link href={`/poet/${ancestors[0]?.id ?? poet.id}`}>{ancestors[0]?.title ?? poet.nickname ?? poet.name}</Link>
          {ancestors.slice(1).map((ancestor) => (
            <span key={ancestor.id} className="contents">
              <span className="breadcrumb-separator" aria-hidden="true">/</span>
              <Link href={`/book/${ancestor.id}`}>{ancestor.title}</Link>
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
                <Link href={`/book/${child.id}`} className="book-section-link">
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
            <Link href={`/book/${cat.previous.id}`} className="poem-nav-link">
              <span className="poem-nav-direction"><Icon name="previous" size={14} />کتاب پیشین</span>
              {cat.previous.title}
            </Link>
          ) : <span />}
          {cat.next ? (
            <Link href={`/book/${cat.next.id}`} className="poem-nav-link poem-nav-link-next">
              <span className="poem-nav-direction">کتاب پسین<Icon name="next" size={14} /></span>
              {cat.next.title}
            </Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
