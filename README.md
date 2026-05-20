# bolong

내가 만든 게임/도구/실험을 한 곳에 모은 카탈로그.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- zod (data validation)
- Vitest + Testing Library

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
```

## Adding or editing projects

1. `npm run dev`
2. Open `http://localhost:3000/admin`
3. Add / edit / delete projects and categories — changes go to `data/projects.json`
4. `git status` to confirm the diff
5. `git commit` and `git push`

Admin is disabled in production builds (redirects to `/`).

## Tests

```bash
npm test         # one-shot
npm run test:watch
```

## Data shape

See `lib/schema.ts` for the canonical zod schemas. `data/projects.json` is validated on read and on every admin write.

## Project layout

```
app/             # Next.js App Router pages and API routes
  page.tsx       # Home dashboard
  about/         # About page
  admin/         # Dev-only admin UI + API
components/      # Header, ProjectCard, ProjectGrid, CategoryTabs, admin/*
lib/             # schema.ts (zod), projects.ts (pure helpers), projects-io.ts (server I/O)
data/            # projects.json — single source of truth
public/          # Static assets, thumbnails
tests/           # Vitest suites mirroring source layout
docs/            # Design spec and implementation plan
```
