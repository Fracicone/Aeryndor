# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Dev server on port 5173 (hot reload)
npm run build        # TypeScript compile + Vite production bundle
npm run lint         # ESLint on all TypeScript/JavaScript files
npm run preview      # Serve the production build locally

npm run import       # Run the data import pipeline (reads ../dnd-world-data/, writes world-data.json + public/assets/)
npm run import:dry   # Dry-run: log what would be imported without writing anything
npm run migrate      # Migrate world-data.json + public/assets/ → Supabase (DB + Storage)
```

There is no test suite configured.

## Architecture

**Aeryndor World Explorer** is a client-only React SPA for exploring a D&D homebrew campaign world. The backend is **Supabase** (Postgres + Storage). There is no custom server.

### Data flow

```
../dnd-world-data/   (external source folder, .docx + images)
        ↓  scripts/import-data.ts  (mammoth for .docx parsing)
src/data/world-data.json  +  public/assets/        ← intermediate only, NOT the live source
        ↓  scripts/migrate-to-supabase.ts           ← uploads images to Storage, inserts rows
Supabase DB (worlds, cities, npcs, lore_articles, extra_contents)
Supabase Storage bucket "assets"
        ↓  src/data/repositories/supabase-repository.ts
        ↓  src/stores/world-store.ts  (Zustand, loaded once at startup)
        ↓  src/hooks/useWorldData.ts
        ↓  Pages & Components
```

`src/data/world-data.json` and `public/assets/` are **intermediate artifacts** of the import step. The live data source is Supabase. To update live data: rerun `npm run import` then `npm run migrate`.

### Supabase

- **Project URL**: `https://ljnpmcstyaeoiihvlwsc.supabase.co`
- **Credentials in `.env`**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (frontend), `SUPABASE_SERVICE_ROLE_KEY` (migration script only, never in frontend code)
- **Client**: `src/lib/supabase.ts` — single `createClient` instance, anon key
- **SQL schema**: `supabase/migrations/001_initial_schema.sql` — already executed; defines all tables, RLS policies, Storage bucket
- **RLS**: SELECT public (anon), INSERT/UPDATE/DELETE only authenticated (`auth.role() = 'authenticated'`)
- **Storage bucket**: `assets` (public) — maps, NPC portraits, extra images

### Repository pattern

`src/data/repositories/interfaces.ts` defines `IWorldRepository`, `ICityRepository`, `INPCRepository`, `ILoreRepository`, `IExtraContentRepository` with full CRUD signatures.

**Active implementation**: `src/data/repositories/supabase-repository.ts` — reads from Supabase, maps snake_case DB columns to camelCase TypeScript types. Write methods (`create`, `update`, `delete`) throw `"Not implemented"` — reserved for a future admin UI.

`src/data/repositories/json-repository.ts` still exists but is **no longer used** by the app. `world-store.ts` imports from `supabase-repository`.

### Authentication

- **Single shared admin account** — created manually on Supabase Dashboard (Authentication → Users). No registration flow in the app.
- **Hook**: `src/hooks/useAuth.ts` — exposes `{ user, isAuthenticated, loading, login(), logout() }`. Uses `supabase.auth.signInWithPassword`, `signOut`, `onAuthStateChange`.
- **Login page**: `/login` route (`src/pages/LoginPage.tsx`) — outside MainLayout, redirects to `/` if already authenticated.
- **Sidebar**: shows "🔐 Accedi" (→ `/login`) when logged out; "🔓 Logout" + "⚙️ Admin" when logged in.
- **Admin-only UI** (placeholder buttons, not yet functional): "✏️ Modifica" on CityPage, NPCPage, LoreArticlePage; "+ Nuovo Personaggio" on CityPage; "+ Nuova Città" on AllCitiesPage; "+ Nuovo Articolo" on LorePage. All call `alert('Funzionalità in arrivo!')`.

### State management

`src/stores/world-store.ts` calls `loadAll()` once via `MainLayout` on startup and caches everything in Zustand. `src/stores/search-store.ts` tracks only UI state (search panel open/closed). Components read from stores via `useWorldStore` and `useSearch`.

### Routing (React Router v6)

| Route | Page |
|---|---|
| `/` | HomeMapPage — immagine statica con pin interattivi, cornice fantasy dorata |
| `/world-map` | WorldMapPage — Leaflet continent map with clickable city pins |
| `/cities` | AllCitiesPage |
| `/city/:cityId` | CityPage — city map + description tabs + NPC grid + extra content |
| `/city/:cityId/npc/:npcId` | NPCPage |
| `/characters` | AllNPCsPage |
| `/lore/:category` | LorePage — article list for a category |
| `/lore/:category/:articleId` | LoreArticlePage |
| `/search` | SearchResultsPage |
| `/admin` | AdminPage (placeholder) |
| `/login` | LoginPage — fuori da MainLayout, solo per non autenticati |

Map pages (WorldMapPage, CityPage, NPCPage, HomeMapPage) are **lazy-loaded** because they bundle Leaflet (~200 KB). Suspense with skeleton loaders handles the wait.

### Maps

Leaflet is used with `CRS.Simple` (no geo-coordinates). The continent map and city maps are JPG images overlaid with interactive pins. `pinX`/`pinY` on `City` are 0–1 fractions of image width/height, **stored in Supabase** (columns `pin_x`, `pin_y`).

**HomeMapPage** uses a static image (`home-page.jpg`) with CSS `object-fit: cover` inside a **91% × 91%** container centered on a dark background. Pin positions are calculated via `computePinPosition()` accounting for cover crop. The frame area (9% gap) is decorated with SVG/CSS gold filigree (corner ornaments + edge dots + outer border rectangle).

### Data import & migration workflow

1. Edit source files in `../dnd-world-data/`
2. `npm run import` → regenerates `src/data/world-data.json` + `public/assets/`
3. `npm run migrate` → uploads images to Supabase Storage and upserts all rows in DB
4. No manual edits to JSON or DB needed

### Constraints (from project spec)

- No Next.js — Vite + React SPA only
- No ORM, no backend server
- No single file over 300 lines
- Code comments written **in Italian**; variable/function names in **English**
- `.docx` files must be parsed with `mammoth` (not pandoc or any other tool)

### Key type definitions

All entities are defined in `src/types/index.ts`. The root structure of `world-data.json` is `WorldData { world, cities, npcs, loreArticles, extraContent }`. `LoreCategory` is a union of `"calendario" | "cosmologia" | "geografia" | "gilda-dei-frammenti" | "storia" | "religione"`.

### Path alias

`@/` resolves to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

### Theme

Tailwind custom palette: `bg-deep` (#0a0a0f), `bg-card` (#13131a), `gold-*` (#c9a84c), `crimson-*` (#8b2500), `parchment` (#e8dcc8). Fonts: **Cinzel** (titles), **Crimson Text** (body), **Fira Code** (mono) — loaded from Google Fonts in `index.css`.
