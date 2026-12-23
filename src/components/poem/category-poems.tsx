"use client";

import Link from "next/link";
import { useState } from "react";
import { poemRefHref, toFaDigits, type PoemSummary } from "@/lib/ganjoor";
import { Icon } from "@/components/icon";

const INITIAL_COUNT = 40;
const PAGE_SIZE = 40;

export function CategoryPoems({ poems, categoryFullUrl }: { poems: PoemSummary[]; categoryFullUrl: string | null }) {
  const [visible, setVisible] = useState(INITIAL_COUNT);

  return (
    <>
      <ul className="poem-list">
        {poems.slice(0, visible).map((poem) => (
          <li key={poem.id}>
            <Link href={poemRefHref(poem, categoryFullUrl)} className="poem-list-link">
              <span className="poem-list-title">{poem.title}</span>
              {poem.excerpt && <span className="poem-list-excerpt">{poem.excerpt}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {visible < poems.length && (
        <div className="list-load-more">
          <button type="button" onClick={() => setVisible((count) => count + PAGE_SIZE)} className="button-secondary">
            <Icon name="next" size={16} />
            نمایش {toFaDigits(Math.min(PAGE_SIZE, poems.length - visible))} شعر دیگر
          </button>
          <p className="list-count fa-nums">
            {toFaDigits(Math.min(visible, poems.length))} از {toFaDigits(poems.length)} شعر
          </p>
        </div>
      )}
    </>
  );
}
