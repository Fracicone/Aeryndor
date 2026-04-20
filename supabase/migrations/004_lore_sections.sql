-- Migrazione 004: sezioni Lore dinamiche
-- Eseguire su Supabase Dashboard → SQL Editor

-- 1. Tabella lore_sections
CREATE TABLE lore_sections (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  emoji      text NOT NULL DEFAULT '📄',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE lore_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lore_sections_select_all"  ON lore_sections FOR SELECT USING (true);
CREATE POLICY "lore_sections_write_auth"  ON lore_sections FOR ALL
  USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- 2. Aggiungi section_id a lore_articles
ALTER TABLE lore_articles
  ADD COLUMN section_id uuid REFERENCES lore_sections(id) ON DELETE CASCADE;

-- 3. Aggiungi section_id a extra_contents (per extra della sezione lore)
ALTER TABLE extra_contents
  ADD COLUMN section_id uuid REFERENCES lore_sections(id) ON DELETE CASCADE;

-- 4. Inserisci le 4 sezioni base
INSERT INTO lore_sections (name, emoji, sort_order) VALUES
  ('Calendario', '📅', 1),
  ('Cosmologia', '🌌', 2),
  ('La Storia',  '📖', 3),
  ('Religione',  '🕯️', 4);

-- 5. Migra articoli esistenti
UPDATE lore_articles SET section_id = (SELECT id FROM lore_sections WHERE name = 'Calendario') WHERE category = 'calendario';
UPDATE lore_articles SET section_id = (SELECT id FROM lore_sections WHERE name = 'Cosmologia') WHERE category = 'cosmologia';
UPDATE lore_articles SET section_id = (SELECT id FROM lore_sections WHERE name = 'La Storia')  WHERE category = 'storia';
UPDATE lore_articles SET section_id = (SELECT id FROM lore_sections WHERE name = 'Religione')  WHERE category = 'religione';

-- Dopo aver verificato la migrazione:
-- ALTER TABLE lore_articles DROP COLUMN category;
