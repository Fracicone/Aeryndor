/**
 * Script di migrazione: world-data.json + public/assets → Supabase.
 * Carica tutte le immagini su Supabase Storage e inserisce i dati nelle tabelle.
 *
 * Prerequisiti:
 *   1. Aver eseguito supabase/migrations/001_initial_schema.sql sulla dashboard
 *   2. Aver impostato SUPABASE_SERVICE_ROLE_KEY nel file .env
 *
 * Comando: npm run migrate
 */

import { config }       from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import { readFileSync }  from 'fs'
import { resolve, join } from 'path'

config()

// ── Configurazione ────────────────────────────────────────────────────────────

const SUPABASE_URL      = process.env.VITE_SUPABASE_URL
const SERVICE_ROLE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌  Mancano variabili d\'ambiente nel file .env:')
  console.error('    VITE_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono obbligatorie.')
  console.error('    Trova la service_role key su: Supabase Dashboard → Settings → API')
  process.exit(1)
}

// Usa la service_role key per bypassare RLS durante la migrazione
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
})

const PROJECT_ROOT = resolve(process.cwd())
const ASSETS_DIR   = join(PROJECT_ROOT, 'public', 'assets')
const DATA_FILE    = join(PROJECT_ROOT, 'src', 'data', 'world-data.json')
const BUCKET       = 'assets'

// ── Utility ───────────────────────────────────────────────────────────────────

/** /assets/maps/X.jpg  →  maps/X.jpg  (path relativo nel bucket) */
function localToStoragePath(localUrl: string): string {
  return localUrl.replace(/^\/assets\//, '')
}

/** Ritorna l'URL pubblico di un file nello storage */
function publicUrl(storagePath: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${storagePath}`
}

function mimeType(filename: string): string {
  if (filename.endsWith('.png'))  return 'image/png'
  if (filename.endsWith('.webp')) return 'image/webp'
  return 'image/jpeg' // .jpg / .jpeg / .jfif
}

/** Carica un file su Supabase Storage. Ritorna l'URL pubblico o null. */
async function uploadImage(localUrl: string): Promise<string | null> {
  const storagePath = localToStoragePath(localUrl)
  const filePath    = join(ASSETS_DIR, storagePath)

  let fileBuffer: Buffer
  try {
    fileBuffer = readFileSync(filePath)
  } catch {
    console.warn(`  ⚠  File non trovato, skippato: ${filePath}`)
    return null
  }

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, fileBuffer, {
      upsert:      true,
      contentType: mimeType(filePath),
    })

  if (error) {
    console.error(`  ✗  Upload fallito (${storagePath}): ${error.message}`)
    return null
  }
  return publicUrl(storagePath)
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('')
  console.log('  🗡️   Aeryndor → Supabase — Migrazione dati')
  console.log('  ════════════════════════════════════════════')

  // Leggi world-data.json
  const data = JSON.parse(readFileSync(DATA_FILE, 'utf8'))

  // ── Step 1: crea/verifica bucket ─────────────────────────────────────────
  console.log('\n  📦  Verifica bucket "assets"...')
  const { error: bucketErr } = await supabase.storage
    .createBucket(BUCKET, { public: true })
  if (bucketErr && !bucketErr.message.toLowerCase().includes('already exists')) {
    console.error('  ✗  Errore creazione bucket:', bucketErr.message)
    console.error('     Assicurati che il bucket sia creato via SQL o dashboard.')
  } else {
    console.log('  ✓  Bucket "assets" pronto')
  }

  // ── Step 2: raccoglie tutti i path immagine ───────────────────────────────
  const imageLocalPaths = new Set<string>([
    '/assets/maps/continent.jpg',
    '/assets/maps/home-page.jpg',
    '/assets/maps/cartina-continente.jpg',
  ])
  if (data.world?.mapImageUrl) imageLocalPaths.add(data.world.mapImageUrl)
  for (const c of data.cities)      if (c.mapImageUrl)       imageLocalPaths.add(c.mapImageUrl)
  for (const n of data.npcs)         if (n.portraitImageUrl)  imageLocalPaths.add(n.portraitImageUrl)
  for (const e of data.extraContent) if (e.imageUrl)          imageLocalPaths.add(e.imageUrl)

  // ── Step 3: upload immagini ───────────────────────────────────────────────
  console.log(`\n  📸  Upload ${imageLocalPaths.size} immagini...`)
  const urlMap = new Map<string, string>()  // localUrl → publicUrl

  for (const localUrl of imageLocalPaths) {
    const url = await uploadImage(localUrl)
    if (url) {
      urlMap.set(localUrl, url)
      console.log(`  ✓  ${localUrl.split('/').pop()}`)
    }
  }
  const uploadedCount = urlMap.size
  console.log(`  →  ${uploadedCount}/${imageLocalPaths.size} caricate`)

  /** Converte un URL locale nel corrispondente URL Supabase Storage */
  const su = (path: string | undefined): string | undefined =>
    path ? (urlMap.get(path) ?? path) : undefined

  // ── Step 4: world ─────────────────────────────────────────────────────────
  console.log('\n  🌍  Inserimento world...')
  const { error: wErr } = await supabase.from('worlds').upsert({
    id:            data.world.id ?? 'aeryndor',
    name:          data.world.name,
    description:   data.world.description ?? '',
    map_image_url: su(data.world.mapImageUrl) ?? '',
  })
  if (wErr) console.error('  ✗  World:', wErr.message)
  else       console.log('  ✓  World inserito')

  // ── Step 5: cities ────────────────────────────────────────────────────────
  console.log('\n  🏰  Inserimento città...')
  let citiesOk = 0
  for (const city of data.cities) {
    const { error } = await supabase.from('cities').upsert({
      id:            city.id,
      name:          city.name,
      description:   city.description ?? '',
      map_image_url: su(city.mapImageUrl),
      pin_x:         city.pinX,
      pin_y:         city.pinY,
    })
    if (error) console.error(`  ✗  ${city.name}: ${error.message}`)
    else       { citiesOk++; console.log(`  ✓  ${city.name}`) }
  }

  // ── Step 6: NPCs ──────────────────────────────────────────────────────────
  console.log('\n  👤  Inserimento NPC...')
  let npcsOk = 0
  for (const npc of data.npcs) {
    const { error } = await supabase.from('npcs').upsert({
      id:                 npc.id,
      name:               npc.name,
      description:        npc.description ?? null,
      portrait_image_url: su(npc.portraitImageUrl) ?? null,
      city_id:            npc.cityId,
      group:              npc.group ?? null,
    })
    if (error) console.error(`  ✗  ${npc.name}: ${error.message}`)
    else       { npcsOk++; console.log(`  ✓  ${npc.name}`) }
  }

  // ── Step 7: lore articles ─────────────────────────────────────────────────
  console.log('\n  📖  Inserimento articoli lore...')
  let loreOk = 0
  for (const article of data.loreArticles) {
    const { error } = await supabase.from('lore_articles').upsert({
      id:       article.id,
      title:    article.title,
      content:  article.content,
      category: article.category,
    })
    if (error) console.error(`  ✗  ${article.title}: ${error.message}`)
    else       { loreOk++; console.log(`  ✓  ${article.title}`) }
  }

  // ── Step 8: extra contents ────────────────────────────────────────────────
  console.log('\n  🗃️   Inserimento extra content...')
  let extraOk = 0
  for (const ec of data.extraContent) {
    const { error } = await supabase.from('extra_contents').upsert({
      id:         ec.id,
      title:      ec.title,
      type:       ec.type,
      content:    ec.content ?? null,
      image_url:  su(ec.imageUrl) ?? null,
      city_id:    ec.cityId ?? null,
      group_name: ec.groupName ?? null,
    })
    if (error) console.error(`  ✗  ${ec.title}: ${error.message}`)
    else       { extraOk++; console.log(`  ✓  ${ec.title}`) }
  }

  // ── Report finale ─────────────────────────────────────────────────────────
  console.log('')
  console.log('  ════════════════════════════════════════════')
  console.log('  📊  Report migrazione')
  console.log('  ────────────────────────────────────────────')
  console.log(`  Immagini caricate : ${uploadedCount} / ${imageLocalPaths.size}`)
  console.log(`  Città             : ${citiesOk} / ${data.cities.length}`)
  console.log(`  NPC               : ${npcsOk} / ${data.npcs.length}`)
  console.log(`  Articoli lore     : ${loreOk} / ${data.loreArticles.length}`)
  console.log(`  Extra content     : ${extraOk} / ${data.extraContent.length}`)
  console.log('  ════════════════════════════════════════════')
  console.log('')

  const allOk = citiesOk === data.cities.length
    && npcsOk === data.npcs.length
    && loreOk === data.loreArticles.length
    && extraOk === data.extraContent.length

  if (allOk) {
    console.log('  ✅  Migrazione completata con successo!')
    console.log('')
    console.log('  Prossimo passo: in src/stores/world-store.ts,')
    console.log('  cambia la riga 10 da:')
    console.log("    import { worldRepo, ... } from '@/data/repositories/json-repository'")
    console.log('  a:')
    console.log("    import { worldRepo, ... } from '@/data/repositories/supabase-repository'")
  } else {
    console.log('  ⚠️   Migrazione completata con alcuni errori. Controlla i log sopra.')
  }
  console.log('')
}

main().catch(err => {
  console.error('\n  ❌  Errore inatteso:', err)
  process.exit(1)
})
