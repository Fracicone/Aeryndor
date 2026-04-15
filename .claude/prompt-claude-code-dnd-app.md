# Progetto: D&D World Explorer — Applicazione Web

## Contesto

Sto costruendo un'app web per esplorare e gestire il mondo homebrew della mia campagna di Dungeons & Dragons. Tutti i contenuti del mondo (testi .docx e immagini .jpg/.png) sono nella cartella `../dnd-world-data/` accanto a questa cartella di progetto. **Leggi la struttura di quella cartella con un `find` ricorsivo prima di iniziare**, così saprai esattamente cosa c'è.

---

## Struttura dei dati sorgente (`../dnd-world-data/`)

La cartella è organizzata così:

```
dnd-world-data/
├── CALENDARIO/
│   └── [uno o più .docx che spiegano il calendario del mondo]
│
├── La Cosmologia/
│   └── [uno o più .docx che spiegano la cosmologia]
│
├── La geografia/
│   ├── Il continente.jpg              ← MAPPA PRINCIPALE DEL CONTINENTE
│   ├── SPOSTAMENTI NEL CONTINENTE.docx
│   │
│   ├── Altri luoghi/                  ← città/località
│   │   ├── [NomeLuogo].docx          ← descrizione
│   │   ├── Mappa [NomeLuogo].jpg     ← mappa (se presente)
│   │   └── PNG [NomeLuogo]/          ← cartella NPC/personaggi
│   │       ├── [NomeNPC].jpg         ← ritratto
│   │       ├── [NomeNPC].docx        ← scheda NPC
│   │       └── ...
│   │
│   ├── Drift/
│   │   ├── Drift.docx
│   │   ├── Mappa Drift.jpg
│   │   ├── PNG Drift/
│   │   │   ├── [NPC].jpg
│   │   │   ├── [NPC].docx
│   │   │   └── ...
│   │   ├── Foto Drift/            ← esempio di cartella extra (solo Drift)
│   │   │   ├── [foto ambientazione].jpg
│   │   │   └── ...
│   │   └── [eventuali altri .docx o .jpg extra]
│   │
│   ├── Dustmere/                      ← stessa struttura
│   ├── Frostgate/
│   ├── Garth/
│   ├── Greendale/
│   ├── Hillfort/
│   └── Saltbay/
│
├── La Gilda dei Frammenti/
│   └── [uno o più .docx che spiegano la gilda]
│
├── La Storia/
│   └── [uno o più .docx che spiegano la storia del mondo]
│
└── Religione/
    └── [uno o più .docx che spiegano le religioni]
```

### Regole di parsing per la cartella `La geografia/`

Per ogni sottocartella di città (Drift, Dustmere, Frostgate, Garth, Greendale, Hillfort, Saltbay, Altri luoghi):

1. **Descrizione città**: il file `.docx` che ha lo **stesso nome della cartella** (es: `Drift/Drift.docx`)
2. **Mappa città**: il file `.jpg` il cui nome inizia con `Mappa ` (es: `Mappa Drift.jpg`)
3. **NPC e personaggi**: dentro la sottocartella `PNG [NomeCittà]/`:
   - File `.jpg` → ritratto del personaggio (il nome file = nome del personaggio)
   - File `.docx` → scheda/descrizione del personaggio (il nome file = nome del personaggio)
   - Se un personaggio ha sia `.jpg` che `.docx` con lo stesso nome, collegali
   - Se ha solo `.jpg` senza `.docx`, importalo comunque con la sola immagine
   - Se ha solo `.docx` senza `.jpg`, importalo con descrizione e senza ritratto
4. **Contenuti extra (file)**: qualsiasi altro file `.docx` o `.jpg` nella cartella della città che NON è la descrizione principale e NON è la mappa → importalo come contenuto aggiuntivo legato alla città (lore locale, note)
5. **Contenuti extra (sottocartelle)**: qualsiasi altra sottocartella che NON è `PNG [NomeCittà]` (es: `Foto Drift`, o altre cartelle specifiche) → scansionala ricorsivamente e importa tutti i file trovati (.jpg/.png come immagini ambientazione, .docx come testi aggiuntivi). Queste cartelle extra non esistono per tutte le città, gestisci dinamicamente. Usa il nome della cartella come titolo del gruppo di contenuti (es: "Foto Drift" → galleria "Foto" nella pagina della città)

### Regole per le altre cartelle (CALENDARIO, La Cosmologia, etc.)

- Ogni cartella contiene uno o più `.docx`
- Ognuno va importato come articolo di lore nella categoria corrispondente
- Il nome del file (senza estensione) è il titolo dell'articolo
- Il nome della cartella è la categoria

---

## Stack tecnologico

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS 3
- **Routing**: React Router v6 (nested routes)
- **State management**: Zustand
- **Mappa interattiva**: Leaflet.js con `CRS.Simple` (mappe custom PNG/JPG, non geo-coordinate)
- **Backend/DB**: Per ora **nessun backend**. Usa un layer di dati locale:
  - Un file `data/world-data.json` generato dallo script di importazione
  - Un pattern repository con interfacce TypeScript, così in futuro posso collegare Supabase o altro senza riscrivere il frontend
  - Le immagini copiate in `public/assets/` e referenziate con path relativi

---

## Architettura dei dati (TypeScript types)

Definisci questi tipi in `src/types/`. Usali sia per il mock data che per i futuri endpoint.

```typescript
interface World {
  id: string;
  name: string;
  description: string;
  mapImageUrl: string; // path a "Il continente.jpg"
}

interface City {
  id: string;
  name: string;
  description: string; // contenuto del .docx principale
  mapImageUrl?: string; // path a "Mappa [Città].jpg"
  pinX: number; // coordinata X sulla mappa continente (0-1)
  pinY: number; // coordinata Y sulla mappa continente (0-1)
  extraContent?: ExtraContent[]; // docx/jpg aggiuntivi trovati
}

interface NPC {
  id: string;
  name: string;
  description?: string; // contenuto del .docx se presente
  portraitImageUrl?: string; // path al .jpg se presente
  cityId: string; // città di appartenenza
}

interface LoreArticle {
  id: string;
  title: string; // nome del file senza estensione
  content: string; // contenuto del .docx convertito in markdown
  category: LoreCategory;
}

type LoreCategory =
  | "calendario"
  | "cosmologia"
  | "geografia" // per file come "SPOSTAMENTI NEL CONTINENTE"
  | "gilda-dei-frammenti"
  | "storia"
  | "religione";

interface ExtraContent {
  id: string;
  title: string;
  type: "text" | "image";
  content?: string; // testo markdown se docx
  imageUrl?: string; // path se jpg/png
  cityId?: string;
}
```

---

## Funzionalità core

### 1. Modalità Esplorazione (accesso libero, no login)

#### Homepage — Mappa del Continente
- Schermo intero con la mappa `Il continente.jpg` renderizzata in Leaflet (`CRS.Simple`, immagine come tile layer)
- Pin/marker cliccabili su ogni città, posizionati secondo `pinX`/`pinY`
- Hover sul pin → tooltip con nome città
- Click sul pin → naviga alla pagina della città
- Pannabilità e zoom con mouse/touch

#### Pagina Città
- In alto: mappa della città (se disponibile) in Leaflet, con pin sui punti/NPC noti
- Sotto la mappa (o in sidebar su desktop): tabs o sezioni per:
  - **Descrizione**: il testo del .docx principale della città
  - **Personaggi (NPC)**: griglia di card con ritratto e nome. Click → apre dettaglio NPC
  - **Contenuti extra**: eventuali altri documenti o immagini trovati nella cartella
- Breadcrumb: `Mondo → [Nome Città]`

#### Pagina NPC
- Layout a due colonne (mobile: stack verticale):
  - Sinistra: ritratto grande (se disponibile)
  - Destra: nome + descrizione completa dal .docx
- Link "torna a [Città]" e breadcrumb: `Mondo → [Città] → [NPC]`

#### Sezione Lore (barra laterale)
- Navigazione sidebar (desktop) / menu hamburger (mobile) con:
  - 🗺️ Mappa (home)
  - 🏰 Città (lista tutte le città)
  - 👥 Personaggi (lista tutti gli NPC, filtrabile per città)
  - 📜 Calendario
  - 🌌 Cosmologia
  - ⚔️ La Gilda dei Frammenti
  - 📖 La Storia
  - 🕯️ Religione
- Ogni sezione lore mostra gli articoli importati dalla rispettiva cartella

#### Ricerca globale
- Barra di ricerca in alto nella sidebar
- Cerca full-text su: nomi città, nomi NPC, contenuti testuali, titoli lore
- Risultati raggruppati per tipo (Città, NPC, Lore)
- Click su risultato → naviga alla pagina corrispondente

### 2. Modalità Inserimento/Editing (per il futuro, predisponi)

Per ora **non implementare** il sistema di autenticazione completo, ma:
- Crea le interfacce repository (`IWorldRepository`, `ICityRepository`, etc.) con metodi CRUD (`getAll`, `getById`, `create`, `update`, `delete`)
- Implementa solo i metodi di lettura (`getAll`, `getById`) leggendo da `world-data.json`
- Lascia i metodi di scrittura come `throw new Error("Not implemented")`
- Aggiungi un commento `// TODO: implementare con Supabase` su ogni metodo non implementato
- Crea un componente placeholder `<AdminPage />` che mostra un messaggio "Modalità editing — coming soon"

---

## Design e UX

### Tema
- **Tema scuro** di default, atmosfera fantasy medievale
- Palette colori:
  - Sfondo principale: `#0a0a0f` (nero profondo)
  - Sfondo card/sidebar: `#13131a`
  - Accento primario: `#c9a84c` (oro)
  - Accento secondario: `#8b2500` (rosso cupo)
  - Testo principale: `#e8dcc8` (panna/pergamena)
  - Testo secondario: `#9a9a8e`
  - Bordi: `#2a2a35`

### Tipografia
- Titoli: **"Cinzel"** (Google Font, serif decorativo medievale)
- Corpo: **"Crimson Text"** (Google Font, serif leggibile)
- Monospace (se serve): **"Fira Code"**

### Layout
- Sidebar fissa a sinistra (260px) su desktop, hamburger menu su mobile
- Area contenuto principale con max-width 1200px centrata
- Le mappe Leaflet occupano tutta la larghezza disponibile
- Card NPC: griglia responsive (4 colonne desktop, 2 tablet, 1 mobile)
- Transizioni fluide tra pagine (fade o slide)

### Responsive
- Breakpoints: mobile < 768px, tablet < 1024px, desktop ≥ 1024px
- Mappe navigabili con gesture touch su mobile
- Sidebar → hamburger menu su mobile
- Card grid si adatta automaticamente

---

## Script di importazione dati

Crea `scripts/import-data.ts` (eseguibile con `tsx`). Questo è lo script più importante.

### Cosa deve fare:

1. **Scansiona** `../dnd-world-data/` ricorsivamente
2. **Leggi i .docx** usando il pacchetto npm `mammoth` per convertirli in markdown/testo
3. **Copia le immagini** (.jpg, .png) in `public/assets/` mantenendo una struttura ordinata:
   - `public/assets/maps/continent.jpg`
   - `public/assets/maps/cities/[nome-citta].jpg`
   - `public/assets/images/npcs/[nome-npc].jpg`
   - `public/assets/images/extra/[nome-file].jpg`
4. **Genera `src/data/world-data.json`** contenente tutti i dati strutturati secondo i tipi TypeScript
5. **Coordinate pin placeholder**: per ogni città, genera `pinX` e `pinY` con valori distribuiti uniformemente (es: prima città 0.2/0.3, seconda 0.5/0.4, etc.) — potrò aggiustarli manualmente nel JSON dopo

### Mapping cartelle → dati:

| Percorso sorgente | Tipo dato | Campo |
|---|---|---|
| `La geografia/Il continente.jpg` | World | `mapImageUrl` |
| `La geografia/[Città]/[Città].docx` | City | `description` |
| `La geografia/[Città]/Mappa [Città].jpg` | City | `mapImageUrl` |
| `La geografia/[Città]/PNG [Città]/*.jpg` | NPC | `portraitImageUrl` |
| `La geografia/[Città]/PNG [Città]/*.docx` | NPC | `description` |
| `La geografia/[Città]/[altri file]` | ExtraContent | vari |
| `La geografia/SPOSTAMENTI NEL CONTINENTE.docx` | LoreArticle | category: "geografia" |
| `CALENDARIO/*.docx` | LoreArticle | category: "calendario" |
| `La Cosmologia/*.docx` | LoreArticle | category: "cosmologia" |
| `La Gilda dei Frammenti/*.docx` | LoreArticle | category: "gilda-dei-frammenti" |
| `La Storia/*.docx` | LoreArticle | category: "storia" |
| `Religione/*.docx` | LoreArticle | category: "religione" |

### Comandi npm:

```json
{
  "scripts": {
    "import": "tsx scripts/import-data.ts",
    "import:dry": "tsx scripts/import-data.ts --dry-run"
  }
}
```

- `npm run import` — esegue importazione completa
- `npm run import:dry` — mostra cosa verrebbe importato senza modificare nulla

---

## Struttura del progetto

```
src/
├── components/
│   ├── maps/              ← ContinentMap, CityMap (wrapper Leaflet)
│   ├── entities/          ← NPCCard, CityCard, LoreCard
│   ├── layout/            ← Sidebar, Breadcrumb, SearchBar, MainLayout
│   └── ui/                ← Button, Modal, Badge, Tabs, LoadingSpinner
├── pages/
│   ├── WorldMapPage.tsx   ← homepage con mappa continente
│   ├── CityPage.tsx       ← dettaglio città con mappa + NPC + contenuti
│   ├── NPCPage.tsx        ← dettaglio singolo NPC
│   ├── LorePage.tsx       ← lista articoli per categoria
│   ├── LoreArticlePage.tsx ← singolo articolo lore
│   ├── SearchResultsPage.tsx
│   ├── AllCitiesPage.tsx  ← lista tutte le città
│   ├── AllNPCsPage.tsx    ← lista tutti gli NPC
│   └── AdminPage.tsx      ← placeholder per editing futuro
├── data/
│   ├── world-data.json    ← generato dallo script di importazione
│   └── repositories/      ← interfacce + implementazione mock
│       ├── interfaces.ts
│       └── json-repository.ts
├── stores/                ← Zustand stores
│   ├── world-store.ts
│   └── search-store.ts
├── types/                 ← TypeScript types
│   └── index.ts
├── hooks/                 ← custom hooks
│   ├── useSearch.ts
│   └── useWorldData.ts
├── utils/
│   └── helpers.ts
├── App.tsx
├── main.tsx
└── index.css              ← Tailwind directives + custom CSS + font imports
```

---

## Priorità di implementazione

Costruisci in quest'ordine. **Fermati dopo ogni step** e dimmi cosa hai fatto, così verifico prima di procedere.

1. **Setup progetto**: Vite + React + TS + Tailwind + React Router + Leaflet + Google Fonts (Cinzel, Crimson Text)
2. **Script di importazione**: `scripts/import-data.ts` — eseguilo su `../dnd-world-data/` e genera `world-data.json` + copia assets
3. **Tipi e repository**: types in `src/types/`, interfacce repository, implementazione JSON
4. **Layout base**: sidebar + routing + tema scuro + breadcrumb
5. **Mappa del continente**: homepage con Leaflet, pin cliccabili sulle città
6. **Pagina città**: mappa città + descrizione + lista NPC + contenuti extra
7. **Pagina NPC**: dettaglio con ritratto e descrizione
8. **Sezioni Lore**: pagine per Calendario, Cosmologia, Gilda, Storia, Religione
9. **Ricerca globale**: full-text search su tutti i contenuti
10. **Polish**: animazioni, loading states, empty states, responsive fine-tuning
11. **Placeholder admin**: pagina AdminPage con messaggio "coming soon"

---

## Vincoli

- **NON** usare Next.js, solo Vite + React SPA
- **NON** installare ORM (Prisma, Drizzle, etc.)
- **NON** creare un backend server — tutto lato client leggendo il JSON
- Ogni componente in un file separato, **nessun file sopra le 300 righe**
- Commenta il codice **in italiano**
- Usa nomi di variabili e funzioni in **inglese**
- I file `.docx` vanno letti con **mammoth** (npm package), non con pandoc
- Le coordinate dei pin sulle mappe saranno placeholder — le aggiusterò io dopo nel JSON

---

Inizia dallo **step 1**. Dopo ogni step, fermati e dimmi cosa hai fatto.
