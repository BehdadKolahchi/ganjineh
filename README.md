# گنجینه (Ganjineh)

A Persian poetry reading room built with Next.js App Router, TypeScript, and Tailwind CSS.

## Features

- Browse poets by century, read biographies, and open books, sections, and poems in a collapsible tree.
- Read poems in a numbered, RTL couplet layout with previous/next navigation, canonical poem URLs, and independently expandable verse meanings.
- Search poem text across the library with filters for poet and verse type.
- Draw a random Hafez or Ganjoor faal card.
- Save favorites and keep reading history in the browser with `localStorage`; no account is required.
- Switch between a warm parchment theme and a dark night-reading theme.
- Responsive, keyboard-accessible interface with loading, empty, and error states.

Text and metadata are fetched server-side from the public [Ganjoor](https://ganjoor.net) API through local Next.js route handlers. Browser requests never call the Ganjoor API directly.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` starts the development server.
- `npm run build` creates a production build.
- `npm run start` serves the production build.
- `npm run lint` runs ESLint.

## Project Structure

- `src/app` contains routes, layouts, route handlers, and global styles.
- `src/components` contains shared UI, poet, and poem components.
- `src/lib` contains the typed Ganjoor client and local browser storage helpers.
- `public/icons/generated` contains the generated icon assets.
- `DESIGN.md` documents the visual direction and design tokens.

## Notes

- Favorites, history, and theme preference stay on the device. Clearing browser storage removes them.
- The supplied image-generation prompt for the icon plate is kept in `ICON_PROMPT.md`.
