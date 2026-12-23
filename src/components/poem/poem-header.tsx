import Link from "next/link";
import type { Category, Poem } from "@/lib/ganjoor";

export function PoemHeader({ poem }: { poem: Poem }) {
  const category = poem.category?.cat;
  const poet = poem.category?.poet;
  const ancestors = category?.ancestors ?? [];

  const crumb = (item: Category, index: number, isCurrent = false) => {
    const isRootPoet = index === 0 && poet && item.id === ancestors[0]?.id;
    return (
      <span key={item.id} className="contents">
        {index > 0 || !poet ? <span className="breadcrumb-separator" aria-hidden="true">/</span> : null}
        <Link
          href={isRootPoet ? `/poet/${poet.id}` : `/book/${item.id}`}
          aria-current={isCurrent ? "page" : undefined}
        >
          {item.title}
        </Link>
      </span>
    );
  };

  return (
    <header className="poem-header">
      <nav className="breadcrumb" aria-label="مسیر شعر">
        {ancestors.map((item, index) => crumb(item, index))}
        {category && !ancestors.some((item) => item.id === category.id) && crumb(category, ancestors.length, true)}
        {!category && <span>{(poem.fullTitle ?? "").split(" » ").slice(0, -1).join(" / ")}</span>}
      </nav>
      <h1 className="poem-title">{poem.title || "بینام"}</h1>
      {poet && <p className="poem-poet">{poet.nickname || poet.name}</p>}
    </header>
  );
}
