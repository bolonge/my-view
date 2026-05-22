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

## Deployment (GitHub Pages, `bonhong2.com`)

The repo is wired for GitHub Pages with a custom domain. Push to `master` (or `main`) and `.github/workflows/deploy.yml` builds a static export and publishes it.

### One-time setup

1. Create a GitHub repo (any name):
   ```bash
   # Option A: with the gh CLI
   gh repo create bolong --public --source=. --remote=origin --push

   # Option B: manually create on github.com, then
   git remote add origin git@github.com:<you>/bolong.git
   git push -u origin master
   ```
2. In the repo settings → **Pages**, set **Source** to **GitHub Actions**.
3. Point DNS for `bonhong2.com` at GitHub Pages. Easiest: add an `ALIAS`/`ANAME` (or four `A` records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) at your DNS provider.
4. On the next push, the workflow deploys to GitHub Pages and serves at `https://bonhong2.com`.

### What the workflow does

- Strips `app/admin/` before building (admin is dev-only and has Node-only I/O that can't run statically)
- Runs `NEXT_STATIC_EXPORT=true NEXT_PUBLIC_SITE_URL=https://bonhong2.com npm run build`
- Uploads the `out/` directory to GitHub Pages

### Verifying locally

```bash
NEXT_STATIC_EXPORT=true NEXT_PUBLIC_SITE_URL=https://bonhong2.com npm run build
# `out/` now contains the static site. Note: keep `app/admin/` in your local
# checkout — it stays in dev. CI is the only place that strips it.
```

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
