/**
 * Typed browser client for the public Ganjoor API (https://api.ganjoor.net).
 *
 * This module is bundled for the browser: it contains types, pure
 * presentation helpers, and read-only fetch calls. The API sends
 * `Access-Control-Allow-Origin` for the deployed origin, so the browser can
 * call its GET endpoints directly.
 */

const API_BASE = process.env.NEXT_PUBLIC_GANJOOR_API_BASE ?? "https://api.ganjoor.net";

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

async function get<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new GanjoorApiError("شبکه در دسترس نیست", 0);
  }
  if (res.status === 404) {
    throw new GanjoorApiError("یافت نشد", 404);
  }
  if (!res.ok) {
    throw new GanjoorApiError(`Ganjoor API ${path} failed: ${res.status}`, res.status);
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
  return get<Century[]>("/api/ganjoor/centuries");
}

/** One poet with bio and the root of their category tree (two levels deep). */
export async function getPoet(id: number): Promise<PoetComplete> {
  return get<PoetComplete>(`/api/ganjoor/poet/${id}`);
}

/** Category by id, optionally with its direct poems. */
export async function getCat(id: number, poems = true): Promise<PoetComplete> {
  return get<PoetComplete>(`/api/ganjoor/cat/${id}?poems=${poems}`);
}

/** Full poem by URL with verses, navigation and containing category. */
export async function getPoemByUrl(fullUrl: string): Promise<Poem> {
  return get<Poem>(
    `/api/ganjoor/poem?url=${encodeURIComponent(fullUrl)}&catInfo=true&navigation=true&verseDetails=true&${POEM_TRIM}`,
  );
}

/** Full poem by id (same shape as getPoemByUrl). */
export async function getPoemById(id: number): Promise<Poem> {
  return get<Poem>(
    `/api/ganjoor/poem/${id}?catInfo=true&navigation=true&verseDetails=true&${POEM_TRIM}`,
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

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/ganjoor/poems/search?${params}`, {
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new GanjoorApiError("شبکه در دسترس نیست", 0);
  }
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
  return get<Poem>(
    `/api/ganjoor/poem/random?poetId=${poetId}&verseDetails=true&${POEM_TRIM}`,
    { cache: "no-store" },
  );
}

/** A random poem from Hafez — the classic فال حافظ. */
export async function getHafezFaal(): Promise<Poem> {
  return get<Poem>("/api/ganjoor/hafez/faal", { cache: "no-store" });
}

/** Link to a poet page on the static host. */
export function poetHref(id: number): string {
  return `/poet/?id=${id}`;
}

/** Link to a book / category page on the static host. */
export function bookHref(id: number): string {
  return `/book/?id=${id}`;
}

/** Link to the reader by Ganjoor poem id (used when a URL slug is unknown). */
export function poemByIdHref(id: number): string {
  return `/read/?id=${id}`;
}

/** Static reader route for a Ganjoor poem URL like `/hafez/ghazal/sh1`. */
export function poemReadHref(fullUrl: string | null | undefined, fallbackId?: number): string {
  if (fullUrl && fullUrl.startsWith("/")) {
    const parts = fullUrl.split("/").filter(Boolean);
    if (parts.length > 0) {
      return `/read/?url=${parts.map(encodeURIComponent).join("/")}`;
    }
  }
  return fallbackId ? poemByIdHref(fallbackId) : "/poets/";
}

/** Static reader route built from a category URL and a poem's urlSlug. */
export function poemSlugHref(
  catFullUrl: string | null | undefined,
  urlSlug: string | null | undefined,
  fallbackId?: number,
): string | null {
  if (catFullUrl && urlSlug) {
    const parts = [...catFullUrl.split("/").filter(Boolean), urlSlug];
    return `/read/?url=${parts.map(encodeURIComponent).join("/")}`;
  }
  return fallbackId ? poemByIdHref(fallbackId) : null;
}

/** Resolve any poem summary without dropping its nested book path. */
export function poemRefHref(poem: PoemSummary, categoryFullUrl?: string | null): string {
  if (poem.fullUrl) return poemReadHref(poem.fullUrl, poem.id);
  return poemSlugHref(categoryFullUrl, poem.urlSlug, poem.id) ?? poemByIdHref(poem.id);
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
