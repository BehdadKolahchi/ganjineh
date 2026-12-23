"use client";

import Link from "next/link";
import { useState } from "react";
import { categoryToTreeNode, poemRefHref, toFaDigits, type TreeNode } from "@/lib/ganjoor";
import { Icon } from "@/components/icon";

const INITIAL_POEMS = 30;
const POEM_PAGE_SIZE = 30;

export function CategoryTree({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const [tree, setTree] = useState(node);
  const [open, setOpen] = useState(depth === 0);
  const [loaded, setLoaded] = useState(node.children.length > 0 || node.poems.length > 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [visiblePoems, setVisiblePoems] = useState(INITIAL_POEMS);

  async function load() {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/cat/${tree.id}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json() as { cat: Parameters<typeof categoryToTreeNode>[0] };
      setTree(categoryToTreeNode(data.cat));
      setLoaded(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && !loaded && !loading) void load();
  }

  const hasContent = tree.children.length > 0 || tree.poems.length > 0;

  return (
    <li className="tree-node" data-depth={depth}>
      <div className="tree-row">
        <button
          type="button"
          onClick={toggle}
          className="tree-toggle"
          aria-expanded={open}
          aria-label={open ? `بستن ${tree.title}` : `گشودن ${tree.title}`}
        >
          <Icon name="chevron" size={14} className={!hasContent && !loaded ? "opacity-30" : ""} />
          <span>{tree.title}</span>
        </button>
        {loading && <span className="tree-status">در حال بارگذاری...</span>}
        {error && (
          <button type="button" onClick={() => void load()} className="text-button">خطا، دوباره</button>
        )}
      </div>

      {open && (
        <ul className="tree-children">
          {tree.children.map((child) => (
            <CategoryTree key={child.id} node={child} depth={depth + 1} />
          ))}
          {tree.poems.slice(0, visiblePoems).map((poem) => (
            <li key={poem.id}>
              <Link href={poemRefHref(poem, tree.fullUrl)} className="tree-poem-link">
                {poem.title}
              </Link>
            </li>
          ))}
          {visiblePoems < tree.poems.length && (
            <li className="tree-load-more">
              <button type="button" onClick={() => setVisiblePoems((count) => count + POEM_PAGE_SIZE)} className="text-button">
                {toFaDigits(tree.poems.length - visiblePoems)} شعر دیگر
              </button>
            </li>
          )}
          {!loaded && !loading && !error && (
            <li className="tree-status">برای دیدن محتوا بگشایید.</li>
          )}
        </ul>
      )}
    </li>
  );
}
