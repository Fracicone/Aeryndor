-- ============================================================
-- Aeryndor World Explorer — Schema iniziale
-- Esegui questo file su: Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Tabelle principali ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS worlds (
  id            TEXT PRIMARY KEY DEFAULT 'aeryndor',
  name          TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  map_image_url TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cities (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  map_image_url TEXT,
  pin_x         REAL NOT NULL DEFAULT 0.5,
  pin_y         REAL NOT NULL DEFAULT 0.5,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS npcs (
  id                 TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  description        TEXT,
  portrait_image_url TEXT,
  city_id            TEXT NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  "group"            TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lore_articles (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL DEFAULT '',
  category   TEXT NOT NULL CHECK (category IN (
    'calendario', 'cosmologia', 'geografia',
    'gilda-dei-frammenti', 'storia', 'religione'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS extra_contents (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  type       TEXT NOT NULL CHECK (type IN ('text', 'image')),
  content    TEXT,
  image_url  TEXT,
  city_id    TEXT REFERENCES cities(id) ON DELETE CASCADE,
  group_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Trigger updated_at automatico ────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_worlds_updated_at
  BEFORE UPDATE ON worlds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_cities_updated_at
  BEFORE UPDATE ON cities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_npcs_updated_at
  BEFORE UPDATE ON npcs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_lore_articles_updated_at
  BEFORE UPDATE ON lore_articles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_extra_contents_updated_at
  BEFORE UPDATE ON extra_contents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Row Level Security ────────────────────────────────────────────────────────

ALTER TABLE worlds         ENABLE ROW LEVEL SECURITY;
ALTER TABLE cities         ENABLE ROW LEVEL SECURITY;
ALTER TABLE npcs           ENABLE ROW LEVEL SECURITY;
ALTER TABLE lore_articles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE extra_contents ENABLE ROW LEVEL SECURITY;

-- SELECT: tutti (anon) — l'app è pubblica
CREATE POLICY "anon_select_worlds"         ON worlds         FOR SELECT USING (true);
CREATE POLICY "anon_select_cities"         ON cities         FOR SELECT USING (true);
CREATE POLICY "anon_select_npcs"           ON npcs           FOR SELECT USING (true);
CREATE POLICY "anon_select_lore_articles"  ON lore_articles  FOR SELECT USING (true);
CREATE POLICY "anon_select_extra_contents" ON extra_contents FOR SELECT USING (true);

-- INSERT / UPDATE / DELETE: solo utenti autenticati
CREATE POLICY "auth_insert_worlds"  ON worlds  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_worlds"  ON worlds  FOR UPDATE USING     (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_worlds"  ON worlds  FOR DELETE USING     (auth.role() = 'authenticated');

CREATE POLICY "auth_insert_cities"  ON cities  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_cities"  ON cities  FOR UPDATE USING     (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_cities"  ON cities  FOR DELETE USING     (auth.role() = 'authenticated');

CREATE POLICY "auth_insert_npcs"    ON npcs    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_npcs"    ON npcs    FOR UPDATE USING     (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_npcs"    ON npcs    FOR DELETE USING     (auth.role() = 'authenticated');

CREATE POLICY "auth_insert_lore"    ON lore_articles FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_lore"    ON lore_articles FOR UPDATE USING     (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_lore"    ON lore_articles FOR DELETE USING     (auth.role() = 'authenticated');

CREATE POLICY "auth_insert_extra"   ON extra_contents FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_extra"   ON extra_contents FOR UPDATE USING     (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_extra"   ON extra_contents FOR DELETE USING     (auth.role() = 'authenticated');

-- ── Storage: bucket "assets" pubblico ────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'assets',
  'assets',
  true,
  10485760,  -- 10 MB per file
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Lettura pubblica del bucket assets
CREATE POLICY "public_read_assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assets');

-- Upload/modifica/cancellazione solo autenticati
CREATE POLICY "auth_upload_assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assets' AND auth.role() = 'authenticated');

CREATE POLICY "auth_update_assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'assets' AND auth.role() = 'authenticated');

CREATE POLICY "auth_delete_assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assets' AND auth.role() = 'authenticated');
