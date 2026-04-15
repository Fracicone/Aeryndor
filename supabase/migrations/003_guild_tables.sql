-- ============================================================
-- Aeryndor — Migrazione 003: Gilda dei Frammenti
-- Crea la tabella guild_diary_entries, aggiunge is_guild_member agli NPC,
-- migra il contenuto dell'articolo lore e lo elimina dalla tabella lore.
-- Esegui su: Supabase Dashboard → SQL Editor
-- ============================================================

-- ── 1. Tabella voci del Diario della Gilda ───────────────────────────────────

CREATE TABLE IF NOT EXISTS guild_diary_entries (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_guild_diary_updated_at
  BEFORE UPDATE ON guild_diary_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE guild_diary_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_select_guild_diary"  ON guild_diary_entries FOR SELECT USING (true);
CREATE POLICY "auth_insert_guild_diary"  ON guild_diary_entries FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_guild_diary"  ON guild_diary_entries FOR UPDATE USING     (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_guild_diary"  ON guild_diary_entries FOR DELETE USING     (auth.role() = 'authenticated');

-- ── 2. Campo is_guild_member nella tabella npcs ──────────────────────────────

ALTER TABLE npcs
  ADD COLUMN IF NOT EXISTS is_guild_member BOOLEAN NOT NULL DEFAULT FALSE;

-- ── 3. Migra il contenuto dell'articolo lore nel diario ──────────────────────

INSERT INTO guild_diary_entries (id, title, content, sort_order)
VALUES (
  'diario-creazione-gilda',
  'La Creazione della Gilda dei Frammenti',
  $$Le ultime ore a Drift

Nelle nostre ultime ore a Drift, dopo aver sventato la minaccia del Culto di Aris e della Pozzomaestra evitando che l'isola sprofondasse negli abissi, abbiamo compiuto un passo decisivo: ci siamo ufficialmente costituiti come Gilda dei Frammenti.

Dopo aver raggiunto una visione più ampia e condivisa del nostro gruppo, ci siamo confrontati a lungo, arrivando a definire il nostro obiettivo principale. Almeno in questa fase iniziale, la Gilda nasce con uno scopo preciso: Espandersi creando un circolo di storici e studiosi che hanno come obiettivo quello di trovare la verità celata nella storia del nostro continente.

In parallelo, e in accordo con un'iniziativa inizialmente solitaria di Aurelion e Sirandor, abbiamo intercettato rispettivamente Anita l'ex bibliotecaria e il membro del Circolo dei Frammenti di Drift.

Dopo un confronto, siamo riusciti a convincerli a unirsi a noi e a condividere il nostro obiettivo. Anita, è stata incaricata di iniziare ad avvicinare alla proprietà di Drift studiosi e storici per poter iniziare l'indagine e lo studio della storia passata. Sotto questo punto di vista la Gilda ha fatto riferimento alla leggenda del figlio di Zerathos chiedendo ad Anita di investigare a riguardo nel disperato tentativo di ricostruire la vicenda dell'incendio della biblioteca. Allo stesso modo, il membro del Circolo è stato incaricato da Sirandor di creare una costola del Circolo e quindi del Culto di Sira all'interno della Gilda collaborando con Anita per gli obiettivi comuni. Loro due rappresenteranno le figure che guideranno la Gilda nella prima base a Drift.

## Il Rituale del Nodo Verde

Una volta convinta Anita e il membro del Circolo a prendersi cura della tenuta, abbiamo trascorso la serata insieme a loro, cercando di entrare quanto più possibile in sintonia ed empatia, così da testarne la fedeltà. Nonostante le loro parole fossero sincere, Aurelion ha deciso di vincolare tale promessa a qualcosa di più profondo e tangibile.

Prima di ritirarsi per la notte, si è recato nel giardino della tenuta acquistata in buona fede dalla regina Azza — una proprietà già esistente, ma ancora da ristrutturare — per dare inizio a un nuovo rituale di natura druidica: il Rituale del Nodo Verde.

Il rituale consiste nel piantare nel terreno della tenuta una serie di semi appartenenti alla stessa famiglia botanica e, contemporaneamente, custodire un seme gemello all'interno di un'ampolla di vetro portatile, preparata per permetterne la germinazione e la crescita.

Durante un'intera notte di concentrazione — otto ore di focus druidico continuo — Aurelion ha eseguito il legame tra questi elementi attraverso l'uso di specifici incantesimi:

**Plant Growth**: utilizzato per nutrire il terreno e favorire la crescita dei semi piantati nel giardino, rendendo il luogo vivo e ricettivo al legame.

**Divinazione**: impiegato per connettere i semi della tenuta con quello custodito nell'ampolla, creando un vincolo invisibile ma stabile tra i due poli.

Il risultato è la creazione di un nodo vitale: un legame tra il giardino della tenuta e il germoglio che crescerà nell'ampolla.

L'incantesimo di Divinazione permette di porre una domanda e ricevere una risposta sincera. In termini narrativi, questo si traduce nell'osservazione del germoglio all'interno dell'ampolla.

Un germoglio rigoglioso, sano e vitale indicherà che il patto è rispettato: Anita si prende cura della tenuta, il giardino prospera e l'obiettivo della Gilda procede.

Un germoglio debole, appassito o in sofferenza segnalerà che qualcosa non va: il patto è stato compromesso, la tenuta è trascurata o utilizzata per altri fini.

## Partenza da Drift

Concluso il Rituale del Nodo Verde, la notte lasciò spazio all'alba. Con essa, la Gilda dei Frammenti diede avvio alle sue prime azioni ufficiali come entità riconosciuta.

La mattina successiva, il gruppo si è mosso secondo un piano preciso:

- Ha fatto visita a Loop, per salutarlo un'ultima volta, data la sua condizione di coma irreversibile.
- Si è recato al palazzo reale, dove ha informato la regina Azza che, una volta completata la ristrutturazione della tenuta, sarà Anita a prendersene cura.
- Ha dichiarato apertamente alla regina Azza che d'ora in avanti potranno essere trovati ovunque nel continente sotto il nome di Gilda dei Frammenti.
- È riuscito a convincere Prozac a unirsi al gruppo per una parte del viaggio.
- Ha lasciato l'isola di Drift via mare e, una volta approdato, ha acquistato dei cavalli per proseguire il viaggio via terra.$$,
  1
)
ON CONFLICT (id) DO UPDATE
  SET title   = EXCLUDED.title,
      content = EXCLUDED.content;

-- ── 4. Rimuovi l'articolo lore dalla tabella lore_articles ───────────────────

DELETE FROM lore_articles
  WHERE category = 'gilda-dei-frammenti';
