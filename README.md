# گنجینه (Ganjineh)

A Persian poetry reading room built with Next.js App Router, TypeScript, and Tailwind CSS, published as a static site on GitHub Pages: [behdadkolahchi.github.io/ganjineh](https://behdadkolahchi.github.io/ganjineh/).

## Features

- Browse poets by century, read biographies, and open books, sections, and poems in a collapsible tree.
- Read poems in a numbered, RTL couplet layout with previous/next navigation and independently expandable verse meanings.
- Search poem text across the library with filters for poet and verse type.
- Draw a random Hafez or Ganjoor faal card.
- Save favorites and keep reading history in the browser with `localStorage`; no account is required.
- Switch between a warm parchment theme and a dark night-reading theme.
- Responsive, keyboard-accessible interface with loading, empty, and error states.

## How it works

The site is fully static (`output: "export"`). The browser fetches texts and metadata directly from the public [Ganjoor](https://ganjoor.net) API (`api.ganjoor.net`), which sends CORS headers for GitHub Pages origins. Dynamic pages (`/poet/?id=…`, `/book/?id=…`, `/read/?url=…`) are static shells that read query parameters and load data client-side — no server is involved.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build with the GitHub Pages base path (`/ganjineh`), the build uses it automatically in production mode; `npm run build` writes the static site to `out/`.

## Scripts

- `npm run dev` starts the development server.
- `npm run build` creates the static production build in `out/`.
- `npm run lint` runs ESLint.

## Deployment

`.github/workflows/pages.yml` builds the site and deploys `out/` to GitHub Pages on every push to `main`. It sets:

- `NEXT_PUBLIC_BASE_PATH` — the `/ganjineh` base path (inlined into icon mask URLs and links).
- `NEXT_PUBLIC_SITE_URL` — the canonical site URL for metadata.

To deploy under a different sub-path or domain, set `NEXT_PUBLIC_BASE_PATH` accordingly (empty string for a root domain).

## Project Structure

- `src/app` contains routes, layouts, and global styles.
- `src/components` contains shared UI, poet, and poem components.
- `src/lib` contains the typed Ganjoor browser client and local browser storage helpers.
- `public/icons/generated` contains the generated icon assets.
- `DESIGN.md` documents the visual direction and design tokens.

## Notes

- Favorites, history, and theme preference stay on the device. Clearing browser storage removes them.
- The supplied image-generation prompt for the icon plate is kept in `ICON_PROMPT.md`.
