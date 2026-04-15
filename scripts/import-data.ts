/**
 * Script di importazione dati per Aeryndor World Explorer
 * Legge ../dnd-world-data/, converte docx→testo, copia immagini,
 * e genera src/data/world-data.json
 *
 * Uso:
 *   npm run import          → importazione completa
 *   npm run import:dry      → dry-run, solo log senza modifiche
 */

import fs from 'fs'
import path from 'path'
import mammoth from 'mammoth'

// ── Configurazione percorsi ────────────────────────────────────────────────────

const PROJECT_ROOT = path.resolve(import.meta.dirname, '..')
const SOURCE_ROOT  = path.resolve(PROJECT_ROOT, '../dnd-world-data')
const PUBLIC_ASSETS = path.resolve(PROJECT_ROOT, 'public/assets')
const OUTPUT_JSON   = path.resolve(PROJECT_ROOT, 'src/data/world-data.json')

const isDryRun = process.argv.includes('--dry-run')

// ── Tipi interni dello script ──────────────────────────────────────────────────

interface WorldData {
  world:        WorldRecord
  cities:       CityRecord[]
  npcs:         NPCRecord[]
  loreArticles: LoreArticle[]
  extraContent: ExtraContent[]
}

interface WorldRecord {
  id:          string
  name:        string
  description: string
  mapImageUrl: string
}

interface CityRecord {
  id:          string
  name:        string
  description: string
  mapImageUrl?: string
  pinX:        number
  pinY:        number
}

interface NPCRecord {
  id:              string
  name:            string
  description?:    string
  portraitImageUrl?: string
  cityId:          string
  group?:          string // eventuale sottogruppo (es. "Custodi del velo")
}

interface LoreArticle {
  id:       string
  title:    string
  content:  string
  category: string
}

interface ExtraContent {
  id:        string
  title:     string
  type:      'text' | 'image'
  content?:  string
  imageUrl?: string
  cityId?:   string
  groupName?: string // nome cartella extra (es. "Foto Drift")
}

// ── Coordinate placeholder per le città ───────────────────────────────────────
// L'utente potrà aggiustarle manualmente nel JSON dopo l'importazione

const CITY_PINS: Record<string, { pinX: number; pinY: number }> = {
  'drift':       { pinX: 0.35, pinY: 0.38 },
  'dustmere':    { pinX: 0.62, pinY: 0.52 },
  'frostgate':   { pinX: 0.22, pinY: 0.18 },
  'garth':       { pinX: 0.55, pinY: 0.28 },
  'greendale':   { pinX: 0.42, pinY: 0.68 },
  'hillfort':    { pinX: 0.72, pinY: 0.32 },
  'saltbay':     { pinX: 0.82, pinY: 0.62 },
  'altri-luoghi':{ pinX: 0.50, pinY: 0.50 },
}

// ── Utility ───────────────────────────────────────────────────────────────────

/** Genera un ID slug da un nome (lowercase, solo alfanumerici e trattini) */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // rimuove accenti
    .replace(/[^a-z0-9\s-]/g, '')    // rimuove caratteri speciali e emoji
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

/** Legge un file .docx e restituisce il testo grezzo (paragrafi separati da \n\n) */
async function readDocx(filePath: string): Promise<string> {
  try {
    const buffer = fs.readFileSync(filePath)
    const result = await mammoth.extractRawText({ buffer })
    if (result.messages.length > 0) {
      const warnings = result.messages.filter(m => m.type === 'warning')
      if (warnings.length > 0) {
        console.warn(`  ⚠ Avvisi mammoth per ${path.basename(filePath)}:`, warnings.length)
      }
    }
    return result.value.trim()
  } catch (err) {
    console.error(`  ✗ Errore lettura docx: ${filePath}`, err)
    return ''
  }
}

/** Copia un file immagine nella destinazione, crea le directory se mancano */
function copyImage(srcPath: string, destPath: string): void {
  if (isDryRun) {
    console.log(`  [DRY] Copia: ${path.basename(srcPath)} → ${destPath.replace(PROJECT_ROOT, '')}`)
    return
  }
  const dir = path.dirname(destPath)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  fs.copyFileSync(srcPath, destPath)
}

/** Restituisce il path pubblico (relativo a public/) come stringa usabile in <img src> */
function publicPath(destPath: string): string {
  const relative = path.relative(path.join(PROJECT_ROOT, 'public'), destPath)
  return '/' + relative.replace(/\\/g, '/')
}

/** Verifica se un nome file è un'immagine supportata */
function isImage(filename: string): boolean {
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(filename)
}

/** Verifica se un nome file è un docx */
function isDocx(filename: string): boolean {
  return /\.docx$/i.test(filename)
}

/** Elenca i file diretti di una cartella (non ricorsivo) */
function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter(name => fs.statSync(path.join(dir, name)).isFile())
}

/** Elenca le sottocartelle dirette di una cartella */
function listDirs(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter(name => fs.statSync(path.join(dir, name)).isDirectory())
}

/** Cerca ricorsivamente tutti i file dentro una cartella */
function findFilesRecursive(dir: string): string[] {
  const results: string[] = []
  if (!fs.existsSync(dir)) return results
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name)
    const stat = fs.statSync(full)
    if (stat.isFile()) results.push(full)
    else if (stat.isDirectory()) results.push(...findFilesRecursive(full))
  }
  return results
}

// ── Importazione World (mappa continente) ─────────────────────────────────────

function importWorld(): WorldRecord {
  console.log('\n🌍 Importazione World...')
  const continentSrc = path.join(SOURCE_ROOT, 'La geografia', 'Il continente.jpg')
  const continentDest = path.join(PUBLIC_ASSETS, 'maps', 'continent.jpg')
  copyImage(continentSrc, continentDest)
  console.log('  ✓ Mappa continente copiata')
  return {
    id:          'aeryndor',
    name:        'Aeryndor',
    description: 'Il mondo di Aeryndor — campagna D&D homebrew.',
    mapImageUrl: publicPath(continentDest),
  }
}

// ── Importazione Città ─────────────────────────────────────────────────────────

/** Trova la cartella PNG degli NPC (case-insensitive, es. "PNG Drift" o "PNG DUSTMERE") */
function findPngFolder(cityDir: string, cityName: string): string | null {
  const dirs = listDirs(cityDir)
  const citySlug = cityName.toLowerCase()
  for (const d of dirs) {
    const lower = d.toLowerCase()
    // Cerca cartella che inizia con "png " e contiene il nome città
    if (lower.startsWith('png') && lower.includes(citySlug)) {
      return path.join(cityDir, d)
    }
  }
  return null
}

/**
 * Importa gli NPC dalla cartella PNG di una città.
 * Gestisce anche sottocartelle di gruppo (es. "Custodi del velo", "Legioni del gelo").
 */
async function importNPCsFromPngFolder(
  pngFolder: string,
  cityId: string,
  npcs: NPCRecord[],
  extraContent: ExtraContent[],
): Promise<void> {
  // ── NPC diretti nella cartella PNG ──
  const files = listFiles(pngFolder)
  const imageFiles = files.filter(isImage)
  const docxFiles  = files.filter(isDocx)

  // Raggruppa immagini e docx per stem (nome senza estensione)
  const imageMap: Record<string, string> = {}
  for (const f of imageFiles) {
    const stem = path.basename(f, path.extname(f))
    imageMap[stem] = path.join(pngFolder, f)
  }

  const docxMap: Record<string, string> = {}
  for (const f of docxFiles) {
    const stem = path.basename(f, path.extname(f))
    docxMap[stem] = path.join(pngFolder, f)
  }

  // Tutte le chiavi uniche (sia da immagini che da docx)
  const allStems = new Set([...Object.keys(imageMap), ...Object.keys(docxMap)])

  for (const stem of allStems) {
    const npcId = `${cityId}-${slugify(stem)}`
    const npc: NPCRecord = { id: npcId, name: stem, cityId }

    if (imageMap[stem]) {
      const ext  = path.extname(imageMap[stem])
      const dest = path.join(PUBLIC_ASSETS, 'images', 'npcs', `${slugify(stem)}${ext}`)
      copyImage(imageMap[stem], dest)
      npc.portraitImageUrl = publicPath(dest)
    }

    if (docxMap[stem]) {
      npc.description = await readDocx(docxMap[stem])
    }

    console.log(`    ✓ NPC: ${stem}${npc.portraitImageUrl ? ' [img]' : ''}${npc.description ? ' [doc]' : ''}`)
    npcs.push(npc)
  }

  // ── Sottocartelle di gruppo dentro PNG (es. "Custodi del velo", "Legioni del gelo") ──
  const subDirs = listDirs(pngFolder)
  for (const subDir of subDirs) {
    const groupPath = path.join(pngFolder, subDir)
    console.log(`    📂 Sottogruppo NPC: ${subDir}`)
    const groupFiles = findFilesRecursive(groupPath)

    // Raggruppa per stem
    const gImageMap: Record<string, string> = {}
    const gDocxMap:  Record<string, string> = {}

    for (const f of groupFiles) {
      const stem = path.basename(f, path.extname(f))
      if (isImage(f)) gImageMap[stem] = f
      if (isDocx(f))  gDocxMap[stem]  = f
    }

    const gStems = new Set([...Object.keys(gImageMap), ...Object.keys(gDocxMap)])
    for (const stem of gStems) {
      const npcId = `${cityId}-${slugify(stem)}`
      const npc: NPCRecord = { id: npcId, name: stem, cityId, group: subDir }

      if (gImageMap[stem]) {
        const ext  = path.extname(gImageMap[stem])
        const dest = path.join(PUBLIC_ASSETS, 'images', 'npcs', `${slugify(stem)}${ext}`)
        copyImage(gImageMap[stem], dest)
        npc.portraitImageUrl = publicPath(dest)
      }

      if (gDocxMap[stem]) {
        npc.description = await readDocx(gDocxMap[stem])
      }

      console.log(`      ✓ NPC [${subDir}]: ${stem}${npc.portraitImageUrl ? ' [img]' : ''}${npc.description ? ' [doc]' : ''}`)
      npcs.push(npc)
    }
  }
}

/** Importa i contenuti extra di una cartella aggiuntiva (es. "Foto Drift") */
async function importExtraFolder(
  folderPath: string,
  folderName: string,
  cityId: string,
  extraContent: ExtraContent[],
): Promise<void> {
  const files = findFilesRecursive(folderPath)
  for (const f of files) {
    const stem = path.basename(f, path.extname(f))
    if (isImage(f)) {
      const ext  = path.extname(f)
      const dest = path.join(PUBLIC_ASSETS, 'images', 'extra', `${slugify(stem)}${ext}`)
      copyImage(f, dest)
      extraContent.push({
        id:        `extra-${cityId}-${slugify(stem)}`,
        title:     stem,
        type:      'image',
        imageUrl:  publicPath(dest),
        cityId,
        groupName: folderName,
      })
      console.log(`    ✓ Extra img [${folderName}]: ${stem}`)
    } else if (isDocx(f)) {
      const content = await readDocx(f)
      extraContent.push({
        id:        `extra-${cityId}-${slugify(stem)}`,
        title:     stem,
        type:      'text',
        content,
        cityId,
        groupName: folderName,
      })
      console.log(`    ✓ Extra doc [${folderName}]: ${stem}`)
    }
  }
}

/** Importa una singola città dalla sua cartella */
async function importCity(
  cityFolderName: string,
  npcs: NPCRecord[],
  extraContent: ExtraContent[],
): Promise<CityRecord | null> {
  const cityDir  = path.join(SOURCE_ROOT, 'La geografia', cityFolderName)
  const cityName = cityFolderName // es. "Drift", "Altri luoghi"
  const cityId   = slugify(cityName)

  console.log(`\n  🏰 Città: ${cityName}`)

  // ── Descrizione principale (docx con stesso nome della cartella) ──
  const mainDocxPath = path.join(cityDir, `${cityName}.docx`)
  let description = ''
  if (fs.existsSync(mainDocxPath)) {
    description = await readDocx(mainDocxPath)
    console.log(`    ✓ Descrizione principale`)
  } else {
    console.log(`    ⚠ Nessun docx principale trovato (${cityName}.docx)`)
  }

  // ── Mappa città (file che inizia con "Mappa ") ──
  let mapImageUrl: string | undefined
  const allFiles = listFiles(cityDir)
  const mapFile  = allFiles.find(f => f.toLowerCase().startsWith('mappa ') && isImage(f))
  if (mapFile) {
    const ext  = path.extname(mapFile)
    const dest = path.join(PUBLIC_ASSETS, 'maps', 'cities', `${cityId}${ext}`)
    copyImage(path.join(cityDir, mapFile), dest)
    mapImageUrl = publicPath(dest)
    console.log(`    ✓ Mappa città: ${mapFile}`)
  }

  // ── NPC dalla cartella PNG ──
  const pngFolder = findPngFolder(cityDir, cityName)
  if (pngFolder) {
    await importNPCsFromPngFolder(pngFolder, cityId, npcs, extraContent)
  }

  // ── Sottocartelle extra (NON la cartella PNG) ──
  const subDirs = listDirs(cityDir)
  const pngFolderName = pngFolder ? path.basename(pngFolder).toLowerCase() : null
  for (const sub of subDirs) {
    if (pngFolderName && sub.toLowerCase() === pngFolderName) continue
    console.log(`    📂 Cartella extra: ${sub}`)
    await importExtraFolder(path.join(cityDir, sub), sub, cityId, extraContent)
  }

  // ── File extra (NON docx principale, NON mappa, NON cartella) ──
  const extraFiles = allFiles.filter(f => {
    if (f === `${cityName}.docx`) return false
    if (mapFile && f === mapFile) return false
    return true
  })
  for (const f of extraFiles) {
    const filePath = path.join(cityDir, f)
    const stem     = path.basename(f, path.extname(f))
    if (isDocx(f)) {
      const content = await readDocx(filePath)
      extraContent.push({
        id:      `extra-${cityId}-${slugify(stem)}`,
        title:   stem,
        type:    'text',
        content,
        cityId,
      })
      console.log(`    ✓ Extra doc: ${f}`)
    } else if (isImage(f)) {
      const ext  = path.extname(f)
      const dest = path.join(PUBLIC_ASSETS, 'images', 'extra', `${slugify(stem)}${ext}`)
      copyImage(filePath, dest)
      extraContent.push({
        id:       `extra-${cityId}-${slugify(stem)}`,
        title:    stem,
        type:     'image',
        imageUrl: publicPath(dest),
        cityId,
      })
      console.log(`    ✓ Extra img: ${f}`)
    }
  }

  const pins = CITY_PINS[cityId] ?? { pinX: 0.5, pinY: 0.5 }
  return {
    id: cityId,
    name: cityName,
    description,
    mapImageUrl,
    pinX: pins.pinX,
    pinY: pins.pinY,
  }
}

/** Importa tutte le città da La geografia/ */
async function importCities(
  npcs: NPCRecord[],
  extraContent: ExtraContent[],
): Promise<CityRecord[]> {
  console.log('\n🗺️  Importazione Città...')
  const geoDir = path.join(SOURCE_ROOT, 'La geografia')
  // Sottocartelle città (escludi file come "Il continente.jpg" e "SPOSTAMENTI...")
  const cityFolders = listDirs(geoDir)
  const cities: CityRecord[] = []
  for (const folder of cityFolders) {
    const city = await importCity(folder, npcs, extraContent)
    if (city) cities.push(city)
  }
  return cities
}

// ── Importazione articoli Lore ─────────────────────────────────────────────────

/** Mappa le cartelle sorgente alle categorie lore */
const LORE_CATEGORIES: Record<string, string> = {
  'CALENDARIO':             'calendario',
  'La Cosmologia':          'cosmologia',
  'La Gilda dei Frammenti': 'gilda-dei-frammenti',
  'La Storia':              'storia',
  'Religione':              'religione',
}

/** Importa tutti gli articoli lore da una cartella (ricorsivamente) */
async function importLoreFolder(
  folderPath: string,
  category: string,
  articles: LoreArticle[],
): Promise<void> {
  const files = findFilesRecursive(folderPath)
  for (const f of files) {
    const ext  = path.extname(f).toLowerCase()
    const stem = path.basename(f, path.extname(f))
    if (ext === '.docx') {
      console.log(`    ✓ [${category}] ${stem}`)
      const content = await readDocx(f)
      articles.push({
        id:       `lore-${category}-${slugify(stem)}`,
        title:    stem,
        content,
        category,
      })
    } else if (ext === '.pdf') {
      // I file PDF nel CALENDARIO non sono leggibili con mammoth — li skippiamo
      console.log(`    ⚠ [${category}] PDF saltato (usa mammoth solo per docx): ${stem}`)
    }
  }
}

/** Importa l'articolo lore speciale SPOSTAMENTI NEL CONTINENTE */
async function importSpostamenti(articles: LoreArticle[]): Promise<void> {
  const filePath = path.join(SOURCE_ROOT, 'La geografia', 'SPOSTAMENTI NEL CONTINENTE.docx')
  if (!fs.existsSync(filePath)) return
  console.log('    ✓ [geografia] SPOSTAMENTI NEL CONTINENTE')
  const content = await readDocx(filePath)
  articles.push({
    id:       'lore-geografia-spostamenti-nel-continente',
    title:    'SPOSTAMENTI NEL CONTINENTE',
    content,
    category: 'geografia',
  })
}

/** Importa tutti gli articoli lore */
async function importLore(): Promise<LoreArticle[]> {
  console.log('\n📜 Importazione Lore...')
  const articles: LoreArticle[] = []

  // Articolo speciale dalla cartella geografia
  await importSpostamenti(articles)

  // Categorie standard
  for (const [folder, category] of Object.entries(LORE_CATEGORIES)) {
    const folderPath = path.join(SOURCE_ROOT, folder)
    if (!fs.existsSync(folderPath)) {
      console.log(`  ⚠ Cartella non trovata: ${folder}`)
      continue
    }
    console.log(`\n  📂 Categoria: ${category} (${folder})`)
    await importLoreFolder(folderPath, category, articles)
  }

  return articles
}

// ── Scrittura output ───────────────────────────────────────────────────────────

function writeOutput(data: WorldData): void {
  if (isDryRun) {
    console.log('\n[DRY] Output JSON non scritto. Riepilogo:')
    console.log(`  Città:         ${data.cities.length}`)
    console.log(`  NPC:           ${data.npcs.length}`)
    console.log(`  Lore articles: ${data.loreArticles.length}`)
    console.log(`  Extra content: ${data.extraContent.length}`)
    return
  }

  const dir = path.dirname(OUTPUT_JSON)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(data, null, 2), 'utf-8')
  console.log(`\n✅ world-data.json scritto: ${OUTPUT_JSON}`)
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('═══════════════════════════════════════════════')
  console.log('  AERYNDOR — Importazione dati mondo D&D')
  console.log(isDryRun ? '  MODALITÀ: DRY RUN (nessuna modifica)' : '  MODALITÀ: COMPLETA')
  console.log('═══════════════════════════════════════════════')
  console.log(`  Sorgente: ${SOURCE_ROOT}`)
  console.log(`  Output:   ${OUTPUT_JSON}`)

  if (!fs.existsSync(SOURCE_ROOT)) {
    console.error(`\n✗ Cartella sorgente non trovata: ${SOURCE_ROOT}`)
    process.exit(1)
  }

  const npcs:         NPCRecord[]    = []
  const extraContent: ExtraContent[] = []

  const world        = importWorld()
  const cities       = await importCities(npcs, extraContent)
  const loreArticles = await importLore()

  const data: WorldData = { world, cities, npcs, loreArticles, extraContent }

  console.log('\n─────────────────────────────────────────────')
  console.log('📊 Riepilogo importazione:')
  console.log(`  Città:         ${cities.length}`)
  console.log(`  NPC:           ${npcs.length}`)
  console.log(`  Lore articles: ${loreArticles.length}`)
  console.log(`  Extra content: ${extraContent.length}`)
  console.log('─────────────────────────────────────────────')

  writeOutput(data)
}

main().catch(err => {
  console.error('\n✗ Errore fatale:', err)
  process.exit(1)
})
