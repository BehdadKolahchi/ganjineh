import Link from "next/link";
import { poemRefHref, type Poem } from "@/lib/ganjoor";
import { Icon } from "@/components/icon";

export function PoemNavigation({ poem, categoryFullUrl }: { poem: Poem; categoryFullUrl: string | null }) {
  const previousHref = poem.previous ? poemRefHref(poem.previous, categoryFullUrl) : null;
  const nextHref = poem.next ? poemRefHref(poem.next, categoryFullUrl) : null;

  return (
    <nav className="poem-navigation" aria-label="ناوبری شعرها">
      {previousHref && poem.previous ? (
        <Link href={previousHref} className="poem-nav-link">
          <span className="poem-nav-direction"><Icon name="previous" size={14} />شعر پیشین</span>
          {poem.previous.title}
        </Link>
      ) : <span className="flex-1" />}
      {nextHref && poem.next ? (
        <Link href={nextHref} className="poem-nav-link poem-nav-link-next">
          <span className="poem-nav-direction">شعر پسین<Icon name="next" size={14} /></span>
          {poem.next.title}
        </Link>
      ) : <span className="flex-1" />}
    </nav>
  );
}
