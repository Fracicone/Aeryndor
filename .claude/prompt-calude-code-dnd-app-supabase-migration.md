## Migrazione da JSON statico a Supabase — Step 1: Setup DB + Migrazione dati

### Configurazione Supabase
Il progetto Supabase è già creato. Ecco le credenziali:
- Project URL: https://ljnpmcstyaeoiihvlwsc.supabase.co
- Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqbnBtY3N0eWFlb2lpaHZsd3NjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxOTQwODksImV4cCI6MjA5MTc3MDA4OX0.aUtAmQH07PmdkH_MbwuYULTr90ejYKacFEzuoGMcIV4

### Cosa devi fare

#### 1. Installa e configura Supabase nel progetto
- Installa `@supabase/supabase-js`
- Crea `src/lib/supabase.ts` con il client configurato
- Crea `.env` con VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (aggiungi .env al .gitignore)

#### 2. Crea le tabelle su Supabase
Genera un file `supabase/migrations/001_initial_schema.sql` con le CREATE TABLE per tutte le entità del mondo. Le tabelle devono rispecchiare i tipi TypeScript già esistenti nel progetto.

Tabelle necessarie (basati sulla struttura dati attuale in world-data.json):
- `worlds` — info mondo principale
- `cities` — città con coordinate pin, descrizione, riferimento mappa
- `npcs` — personaggi con ritratto, descrizione, city_id
- `lore_articles` — articoli di lore con categoria (calendario, cosmologia, storia, religione, gilda-dei-frammenti, geografia)
- `extra_contents` — contenuti extra legati alle città (foto, documenti aggiuntivi)

Ogni tabella deve avere: id (uuid, default gen_random_uuid()), created_at, updated_at.
Usa foreign key dove serve (npcs.city_id → cities.id, etc.).

IMPORTANTE: Poi vai sulla Supabase Dashboard → SQL Editor ed esegui questo file SQL per creare le tabelle. Dato che non hai accesso diretto alla dashboard, stampa il contenuto SQL completo nella chat così lo copio e lo eseguo io manualmente.

#### 3. Configura Row Level Security (RLS)
Per ogni tabella, crea le policy RLS:
- SELECT: permesso a tutti (anon) — l'app è leggibile senza login
- INSERT, UPDATE, DELETE: permesso solo agli utenti autenticati
Stampa anche queste query SQL nella chat.

#### 4. Crea lo script di migrazione dati
Crea `scripts/migrate-to-supabase.ts` che:
1. Legge world-data.json (i dati attuali)
2. Per ogni immagine (mappe, ritratti NPC) → la carica su Supabase Storage in un bucket chiamato "assets" (crea il bucket se non esiste)
3. Per ogni entità (città, NPC, lore, extra) → la inserisce nella tabella corrispondente con gli URL delle immagini aggiornati a quelli di Supabase Storage
4. Logga un report: N città migrate, N NPC migrati, N articoli migrati, N immagini caricate

NON eseguire lo script automaticamente — stampami il comando per lanciarlo.

#### 5. Aggiorna il frontend per leggere da Supabase
- Aggiorna le implementazioni dei repository (in src/data/repositories/) per leggere da Supabase invece che da world-data.json
- Mantieni le stesse interfacce repository — cambia solo l'implementazione interna
- Sostituisci le chiamate che leggono il JSON con query Supabase (supabase.from('cities').select('*'), etc.)
- Le immagini ora vengono da Supabase Storage: aggiorna gli URL delle immagini per usare supabase.storage.from('assets').getPublicUrl()

#### 6. Gestione immagini
- Crea un bucket "assets" su Supabase Storage con accesso pubblico in lettura
- Struttura: assets/maps/continent.jpg, assets/maps/cities/[nome].jpg, assets/npcs/[nome].jpg, assets/extra/[nome].jpg
- Stampa nella chat la query SQL per creare il bucket e le policy di accesso pubblico

### Vincoli
- L'app deve funzionare ESATTAMENTE come prima dopo la migrazione — stessa UI, stessi dati, stesse immagini
- Mantieni world-data.json come fallback/backup, non cancellarlo
- Non toccare ancora l'autenticazione o i form di editing — quelli vengono dopo
- Se qualcosa richiede azioni manuali sulla dashboard Supabase (eseguire SQL, creare bucket), stampa le istruzioni chiare nella chat

Inizia e fermati quando hai le query SQL da farmi eseguire sulla dashboard Supabase.