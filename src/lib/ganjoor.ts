/**
 * Typed client for the public Ganjoor API (https://api.ganjoor.net).
 *
 * All calls are intended for the server side (server components / route
 * handlers) so the browser never talks to the API directly and CORS never
 * becomes an issue. Read-only GETs are cached with Next's fetch cache and
 * revalidated on a sensible schedule.
 */

const API_BASE = process.env.GANJOOR_API_BASE ?? "https://api.ganjoor.net";

/** How long read-only content stays fresh in the fetch cache (24h). */
const REVALIDATE_CONTENT = 60 * 60 * 24;
/** Poets/centuries lists change even less often. */
const REVALIDATE_LISTS = 60 * 60 * 24 * 7;

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface Poet {
  id: number;
  name: string | null;
  /** تخلص — the pen name, usually the short familiar name. */
  nickname: string | null;
  description: string | null;
  fullUrl: string | null;
  rootCatId: number;
  imageUrl: string | null;
  birthYearInLHijri: number;
  validBirthDate: boolean;
  deathYearInLHijri: number;
  validDeathDate: boolean;
  pinOrder: number;
  birthPlace: string | null;
  deathPlace: string | null;
}

export interface PoemSummary {
  id: number;
  title: string | null;
  urlSlug: string | null;
  /** Optional on list responses; the full URL is included on poem responses. */
  fullUrl?: string | null;
  excerpt?: string | null;
}

export interface Category {
  id: number;
  title: string | null;
  urlSlug: string | null;
  fullUrl: string | null;
  catType: number;
  description: string | null;
  descriptionHtml: string | null;
  next: Category | null;
  previous: Category | null;
  ancestors: Category[] | null;
  children: Category[] | null;
  poems: PoemSummary[] | null;
}

export interface PoetComplete {
  poet: Poet;
  cat: Category;
}

export interface TreeNode {
  id: number;
  title: string;
  fullUrl: string | null;
  children: TreeNode[];
  poems: PoemSummary[];
}

/** Convert the API's nested category payload into a lazy-tree node. */
export function categoryToTreeNode(category: Category): TreeNode {
  return {
    id: category.id,
    title: category.title ?? "بی‌نام",
    fullUrl: category.fullUrl ?? null,
    children: (category.children ?? []).map(categoryToTreeNode),
    poems: (category.poems ?? []).map((poem) => ({
      ...poem,
      fullUrl: poem.fullUrl ?? null,
    })),
  };
}

export type VersePosition =
  | 0 // Right — first mesra of a beyt
  | 1 // Left — second mesra of a beyt
  | 2 // Centered text
  | 3 // Single (one-line) verse
  | 4 // Paragraph (prose)
  | 5; // Comment block

export interface Verse {
  vOrder: number;
  coupletIndex: number | null;
  versePosition: VersePosition;
  text: string | null;
  coupletSummary: string | null;
}

export type PoemRef = PoemSummary;

export interface Poem {
  id: number;
  title: string | null;
  excerpt?: string | null;
  fullTitle: string | null;
  fullUrl: string | null;
  urlSlug: string | null;
  plainText: string | null;
  language: string | null;
  next: PoemRef | null;
  previous: PoemRef | null;
  verses: Verse[] | null;
  /** Immediate containing category (with its poet) when catInfo was requested. */
  category: PoetComplete | null;
}

export interface Century {
  id: number;
  name: string | null;
  startYear: number;
  endYear: number;
  /** Group 0 is the pinned (برگزیده) poets. */
  poets: Poet[] | null;
}

/** Parsed `paging-headers` response header used by the search endpoint. */
export interface Paging {
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface SearchResult {
  poems: Poem[];
  paging: Paging | null;
}

/* ------------------------------------------------------------------ */
/* Internal helpers                                                    */
/* ------------------------------------------------------------------ */

export class GanjoorApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "GanjoorApiError";
  }
}

async function get<T>(path: string, revalidate: number): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate },
  });
  if (res.status === 404) {
    throw new GanjoorApiError("یافت نشد", 404);
  }
  if (!res.ok) {
    throw new GanjoorApiError(
      `Ganjoor API ${path} failed: ${res.status}`,
      res.status,
    );
  }
  return (await res.json()) as T;
}

function parsePaging(res: Response): Paging | null {
  const raw = res.headers.get("paging-headers");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Paging;
  } catch {
    return null;
  }
}

/** Flags that keep the poem payload small (the defaults pull ~500KB of comments). */
const POEM_TRIM = "comments=false&recitations=false&images=false&songs=false&relatedpoems=false";

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/** Poets grouped by century; group 0 holds the pinned (برگزیده) poets. */
export async function getCenturies(): Promise<Century[]> {
  return get<Century[]>("/api/ganjoor/centuries", REVALIDATE_LISTS);
}

/** One poet with bio and the root of their category tree (two levels deep). */
export async function getPoet(id: number): Promise<PoetComplete> {
  return get<PoetComplete>(`/api/ganjoor/poet/${id}`, REVALIDATE_CONTENT);
}

/** Category by id, optionally with its direct poems. */
export async function getCat(id: number, poems = true): Promise<PoetComplete> {
  return get<PoetComplete>(
    `/api/ganjoor/cat/${id}?poems=${poems}`,
    REVALIDATE_CONTENT,
  );
}

/** Full poem by URL with verses, navigation and containing category. */
export async function getPoemByUrl(fullUrl: string): Promise<Poem> {
  return get<Poem>(
    `/api/ganjoor/poem?url=${encodeURIComponent(fullUrl)}&catInfo=true&navigation=true&verseDetails=true&${POEM_TRIM}`,
    REVALIDATE_CONTENT,
  );
}

/** Full poem by id (same shape as getPoemByUrl). */
export async function getPoemById(id: number): Promise<Poem> {
  return get<Poem>(
    `/api/ganjoor/poem/${id}?catInfo=true&navigation=true&verseDetails=true&${POEM_TRIM}`,
    REVALIDATE_CONTENT,
  );
}

/** Full-text search across all of Ganjoor. */
export async function searchPoems(options: {
  term: string;
  page?: number;
  pageSize?: number;
  poetId?: number;
  type?: number;
}): Promise<SearchResult> {
  const { term, page = 1, pageSize = 10, poetId, type = 7 } = options;
  const params = new URLSearchParams({
    term,
    PageNumber: String(page),
    PageSize: String(pageSize),
  });
  if (poetId && poetId > 0) params.set("poetId", String(poetId));
  if (type !== 7) params.set("t", String(type));

  const res = await fetch(`${API_BASE}/api/ganjoor/poems/search?${params}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 * 10 },
  });
  if (!res.ok) {
    throw new GanjoorApiError(`search failed: ${res.status}`, res.status);
  }
  const poems = (await res.json()) as Poem[];
  return { poems, paging: parsePaging(res) };
}

/**
 * A random poem. poetId=0 means anywhere on Ganjoor; explicit-content
 * poems are never returned by this endpoint.
 */
export async function getRandomPoem(poetId = 0): Promise<Poem> {
  const res = await fetch(
    `${API_BASE}/api/ganjoor/poem/random?poetId=${poetId}&verseDetails=true&${POEM_TRIM}`,
    { cache: "no-store" },
  );
  if (!res.ok) {
    throw new GanjoorApiError(`random poem failed: ${res.status}`, res.status);
  }
  return (await res.json()) as Poem;
}

/** A random poem from Hafez — the classic فال حافظ. */
export async function getHafezFaal(): Promise<Poem> {
  const res = await fetch(`${API_BASE}/api/ganjoor/hafez/faal`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new GanjoorApiError(`faal failed: ${res.status}`, res.status);
  }
  return (await res.json()) as Poem;
}

/** Canonical reader route for a poem URL like `/hafez/ghazal/sh1`. */
export function poemReadHref(fullUrl: string | null | undefined, fallbackId?: number): string {
  if (fullUrl && fullUrl.startsWith("/")) {
    const parts = fullUrl.split("/").filter(Boolean);
    if (parts.length > 0) {
      return `/read/${parts.map(encodeURIComponent).join("/")}`;
    }
  }
  return fallbackId ? `/poem/${fallbackId}` : "/poets";
}

/** Reader route built from a category URL and a poem's urlSlug. */
export function poemSlugHref(
  catFullUrl: string | null | undefined,
  urlSlug: string | null | undefined,
  fallbackId?: number,
): string | null {
  if (catFullUrl && urlSlug) {
    const parts = [...catFullUrl.split("/").filter(Boolean), urlSlug];
    return `/read/${parts.map(encodeURIComponent).join("/")}`;
  }
  return fallbackId ? `/poem/${fallbackId}` : null;
}

/** Resolve any poem summary without dropping its nested book path. */
export function poemRefHref(poem: PoemSummary, categoryFullUrl?: string | null): string {
  if (poem.fullUrl) return poemReadHref(poem.fullUrl, poem.id);
  return poemSlugHref(categoryFullUrl, poem.urlSlug, poem.id) ?? `/poem/${poem.id}`;
}

/* ------------------------------------------------------------------ */
/* Presentation helpers                                                */
/* ------------------------------------------------------------------ */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert Latin digits in a number to Persian digits. */
export function toFaDigits(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** «۷۲۶ – ۷۹۲ هجری قمری» or just the known year. */
export function poetEra(poet: Poet): string {
  const birth = poet.validBirthDate ? poet.birthYearInLHijri : null;
  const death = poet.validDeathDate ? poet.deathYearInLHijri : null;
  if (birth && death) return `${toFaDigits(birth)} – ${toFaDigits(death)} هـ.ق`;
  if (death) return `درگذشتهٔ ${toFaDigits(death)} هـ.ق`;
  if (birth) return `زادهٔ ${toFaDigits(birth)} هـ.ق`;
  return "تاریخ دقیق در دسترس نیست";
}

export interface Couplet {
  index: number;
  verses: Verse[];
}

/**
 * Group a poem's verses into couplets (beyts). A couplet is the two
 * Right/Left mesras sharing a coupletIndex; Centered, Single and
 * Paragraph verses become their own blocks in document order.
 */
export function groupCouplets(verses: Verse[]): Couplet[] {
  const groups: Couplet[] = [];
  let current: Couplet | null = null;
  let lastIndex: number | null = null;

  for (const verse of verses) {
    const isBeytHalf = verse.versePosition === 0 || verse.versePosition === 1;
    if (!isBeytHalf) {
      groups.push({ index: groups.length, verses: [verse] });
      current = null;
      lastIndex = null;
      continue;
    }
    const idx = verse.coupletIndex;
    if (current && idx !== null && idx === lastIndex) {
      current.verses.push(verse);
    } else {
      current = { index: idx ?? groups.length, verses: [verse] };
      groups.push(current);
      lastIndex = idx;
    }
  }
  return groups;
}

/**
 * The first couplet of a poem — what فال shows. Falls back to the
 * opening lines of plainText when the poem arrives without verses.
 */
export function firstCouplet(poem: Poem): { lines: string[]; summary: string | null } {
  if (poem.verses && poem.verses.length > 0) {
    const groups = groupCouplets(poem.verses);
    const first = groups[0];
    const lines = first.verses.map((v) => v.text ?? "").filter(Boolean);
    const summary =
      first.verses.find((v) => v.coupletSummary)?.coupletSummary ?? null;
    if (lines.length > 0) return { lines, summary };
  }
  const lines = (poem.plainText ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 2);
  return { lines, summary: null };
}

/** Split plainText into trimmed non-empty lines. */
export function plainLines(poem: Poem): string[] {
  return (poem.plainText ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}
