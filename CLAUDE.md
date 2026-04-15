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
Supabase DB (worlds, cities, npcs, lore_articles, extra_contents, guild_diary_entries)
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
- **RLS**: SELECT public (anon), INSERT/UPDATE/DELETE only authenticated (`auth.role() = 'authenticated'`)
- **Storage bucket**: `assets` (public) — maps, NPC portraits, extra images

### Supabase Tables

| Tabella | Descrizione | Colonne chiave |
|---|---|---|
| `worlds` | Record singolo (id='aeryndor') | `name`, `description`, `map_image_url` |
| `cities` | Città e altri luoghi | `name`, `description`, `map_image_url`, `pin_x`, `pin_y`, `location_type` |
| `npcs` | Personaggi / NPC | `name`, `description`, `portrait_image_url`, `city_id`, `group`, `is_guild_member` |
| `lore_articles` | Articoli lore (docx importati) | `title`, `content`, `category` |
| `extra_contents` | Immagini/testi extra legati a una città | `title`, `type`, `content`, `image_url`, `city_id`, `group_name` |
| `guild_diary_entries` | Voci del diario della Gilda dei Frammenti | `title`, `content`, `sort_order` |

**Migrazioni eseguite** (in `supabase/migrations/`):
- `001_initial_schema.sql` — schema iniziale, RLS, bucket Storage
- `002_add_location_type.sql` — aggiunge `location_type` a `cities`, inserisce "Villaggio del Lago Erkan"
- `003_guild_tables.sql` — crea `guild_diary_entries`, aggiunge `is_guild_member` agli NPC, migra il lore della Gilda

### Campo `location_type` su `cities`

Le città e gli altri luoghi condividono la stessa tabella `cities`. Il campo `location_type TEXT CHECK IN ('city','place')` li distingue:
- `'city'` — città vere (Drift, Dustmere, Frostgate, Garth, Greendale, Hillfort, Saltbay)
- `'place'` — altri luoghi (es. Villaggio del Lago Erkan)

### Repository pattern

`src/data/repositories/interfaces.ts` definisce le interfacce CRUD: `IWorldRepository`, `ICityRepository`, `INPCRepository`, `ILoreRepository`, `IExtraContentRepository`, `IGuildDiaryRepository`.

**Implementazione attiva**: `src/data/repositories/supabase-repository.ts` — legge da Supabase, mappa snake_case → camelCase. I metodi di scrittura (`create`, `update`, `delete`) lanciano `"Not implemented"`.

`src/data/repositories/json-repository.ts` esiste ma **non è più usato**.

### Authentication

- **Account admin singolo** — creato manualmente su Supabase Dashboard.
- **Hook**: `src/hooks/useAuth.ts` — `{ user, isAuthenticated, loading, login(), logout() }`.
- **Login page**: `/login` (fuori da MainLayout).
- **Admin-only UI**: bottoni "✏️ Modifica", "+ Nuovo Personaggio", "+ Nuova Città", "+ Nuovo Articolo" — tutti placeholder (`alert('Funzionalità in arrivo!')`).

### State management

`src/stores/world-store.ts` chiama `loadAll()` una volta via `MainLayout` e cachea tutto in Zustand:
- `world`, `cities`, `npcs`, `loreArticles`, `extraContent`, `guildDiaryEntries`

`src/stores/search-store.ts` — solo stato UI (pannello ricerca aperto/chiuso).

### Routing (React Router v6)

| Route | Pagina | Note |
|---|---|---|
| `/` | `HomeMapPage` | Mappa statica con pin interattivi, cornice fantasy |
| `/world-map` | `WorldMapPage` | Leaflet, mappa esplorabile |
| `/cities` | `AllCitiesPage` | Griglia città (filtra `locationType !== 'place'`) |
| `/city/:cityId` | `CityPage` | Mappa città + tabs: Descrizione, Personaggi, Extra |
| `/city/:cityId/npc/:npcId` | `NPCPage` | Dettaglio NPC con breadcrumb adattivo |
| `/altri-luoghi` | `AllPlacesPage` | Griglia luoghi (`locationType === 'place'`) |
| `/altri-luoghi/:placeId` | `PlacePage` | Tabs: Descrizione, Personaggi, Extra |
| `/altri-luoghi/:placeId/npc/:npcId` | `NPCPage` | Breadcrumb → Altri Luoghi |
| `/gilda-dei-frammenti` | `GildaPage` | Tabs: Diario, Membri, Extra |
| `/gilda-dei-frammenti/diario/:entryId` | `GuildDiaryEntryPage` | Voce del diario con nav prev/next |
| `/gilda-dei-frammenti/membri/:npcId` | `GuildMemberPage` | Dettaglio membro Gilda |
| `/characters` | `AllNPCsPage` | Tutti gli NPC |
| `/lore/:category` | `LorePage` | Lista articoli per categoria |
| `/lore/:category/:articleId` | `LoreArticlePage` | Singolo articolo |
| `/search` | `SearchResultsPage` | Risultati ricerca globale |
| `/admin` | `AdminPage` | Placeholder |
| `/login` | `LoginPage` | Fuori da MainLayout |
| `/lore/gilda-dei-frammenti` | redirect | → `/gilda-dei-frammenti` |

Pagine con Leaflet sono **lazy-loaded** (code splitting): `HomeMapPage`, `WorldMapPage`, `CityPage`, `NPCPage`.

### Sidebar — sezioni

**ESPLORA**:
- 🏠 Home Page → `/`
- 🗺️ Cartina del Continente → `/world-map`
- 🏰 Città → `/cities`
- 🏕️ Altri Luoghi → `/altri-luoghi`
- ⚔️ Gilda dei Frammenti → `/gilda-dei-frammenti`
- 👥 Personaggi → `/characters`

**LORE**:
- 📅 Calendario → `/lore/calendario`
- 🌌 Cosmologia → `/lore/cosmologia`
- 📖 La Storia → `/lore/storia`
- 🕯️ Religione → `/lore/religione`

*(Gilda dei Frammenti rimossa dalla sezione Lore — contenuto migrato nella sezione Esplora)*

### Maps

Leaflet con `CRS.Simple` (niente coordinate geografiche). `pinX`/`pinY` sono frazioni 0–1 della larghezza/altezza dell'immagine, salvate in Supabase.

`HomeMapPage` usa una whitelist hardcoded `MAIN_CITY_IDS` per mostrare solo le 7 città sulla mappa — gli altri luoghi non compaiono mai sui pin.

### NPCCard — routing flessibile

`NPCCard` accetta:
- `basePath?: string` (default `'city'`) — costruisce `/${basePath}/${cityId}/npc/${npc.id}`
- `customTo?: string` — sovrascrive completamente l'URL (usato per i membri della Gilda)

`NPCPage` rileva `city.locationType` e adatta breadcrumb e link di ritorno (città → `/city/`, luoghi → `/altri-luoghi/`).

---

## Struttura cartelle

```
src/
├── App.tsx                        # Routing root
├── components/
│   ├── entities/
│   │   ├── LoreCard.tsx           # Card articolo lore
│   │   └── NPCCard.tsx            # Card NPC (basePath / customTo)
│   ├── layout/
│   │   ├── Breadcrumb.tsx
│   │   ├── MainLayout.tsx         # Shell con sidebar + header mobile
│   │   ├── Sidebar.tsx            # Nav principale (ESPLORA + LORE)
│   │   └── SearchBar.tsx
│   ├── maps/
│   │   ├── CityMap.tsx            # Leaflet mappa città
│   │   └── ContinentMap.tsx       # Leaflet mappa continente
│   └── ui/
│       ├── Badge.tsx
│       ├── ErrorBoundary.tsx
│       ├── LoadingSpinner.tsx
│       ├── MarkdownContent.tsx
│       ├── Skeleton.tsx
│       └── Tabs.tsx
├── data/
│   ├── repositories/
│   │   ├── interfaces.ts          # Contratti CRUD
│   │   ├── supabase-repository.ts # Implementazione attiva
│   │   └── json-repository.ts     # Non usato (legacy)
│   └── world-data.json            # Artifact intermedio dell'import
├── hooks/
│   ├── useAuth.ts
│   ├── useDocumentTitle.ts
│   ├── useSearch.ts
│   └── useWorldData.ts            # useWorldData, useCity, usePlace, usePlaces,
│                                  # useCityNPCs, useNPC, useLore, useLoreArticle,
│                                  # useGuildDiary, useGuildDiaryEntry, useGuildMembers
├── lib/
│   └── supabase.ts                # Client Supabase singleton
├── pages/
│   ├── AdminPage.tsx
│   ├── AllCitiesPage.tsx
│   ├── AllNPCsPage.tsx
│   ├── AllPlacesPage.tsx
│   ├── CityPage.tsx
│   ├── GildaPage.tsx              # Tabs: Diario / Membri / Extra
│   ├── GuildDiaryEntryPage.tsx
│   ├── GuildMemberPage.tsx
│   ├── HomeMapPage.tsx
│   ├── LoginPage.tsx
│   ├── LoreArticlePage.tsx
│   ├── LorePage.tsx
│   ├── NPCPage.tsx                # Breadcrumb adattivo (city / place / gilda)
│   ├── PlacePage.tsx
│   ├── SearchResultsPage.tsx
│   └── WorldMapPage.tsx
├── stores/
│   ├── world-store.ts             # Zustand: world, cities, npcs, loreArticles,
│   │                              #          extraContent, guildDiaryEntries
│   └── search-store.ts
├── types/
│   ├── index.ts                   # World, City, NPC, LoreArticle, ExtraContent,
│   │                              # GuildDiaryEntry, LoreCategory, SearchResult
│   └── lore-meta.ts               # Metadati categorie lore (icon, label, description)
└── utils/
    └── helpers.ts

supabase/
└── migrations/
    ├── 001_initial_schema.sql
    ├── 002_add_location_type.sql
    └── 003_guild_tables.sql

scripts/
├── import-data.ts                 # Legge ../dnd-world-data/, produce world-data.json
└── migrate-to-supabase.ts         # Carica dati su Supabase DB + Storage
```

---

## Convenzioni

### Codice
- **Nessun file sopra 300 righe**
- **Commenti in italiano**, nomi variabili/funzioni in **inglese**
- Path alias: `@/` → `src/`
- `.docx` parsati con **mammoth** (non pandoc o altri)
- Nessun Next.js, nessun ORM, nessun server custom

### Theme (Tailwind custom)

| Token | Valore |
|---|---|
| `bg-deep` | `#0a0a0f` |
| `bg-card` | `#13131a` |
| `gold` | `#c9a84c` |
| `gold-light` | variante chiara gold |
| `crimson` | `#8b2500` |
| `parchment` | `#e8dcc8` |

### Font (Google Fonts, caricati in `index.css`)
- **Cinzel** — titoli, display, font-display
- **Crimson Text** — corpo, font-body
- **Fira Code** — monospace, font-mono

### Gestione dati import/migrate
1. Modifica sorgenti in `../dnd-world-data/`
2. `npm run import` → rigenera `world-data.json` + `public/assets/`
3. `npm run migrate` → upload su Supabase Storage + upsert righe DB
4. Nessuna modifica manuale a JSON o DB necessaria

### Per aggiungere un membro della Gilda dei Frammenti
Sul DB Supabase: impostare `is_guild_member = true` sulla riga corrispondente nella tabella `npcs`. Il membro apparirà automaticamente nella tab "Membri" di `GildaPage`.

### Per aggiungere un nuovo "Altro Luogo"
Sul DB Supabase: inserire una riga in `cities` con `location_type = 'place'`. Apparirà automaticamente in `/altri-luoghi`.
