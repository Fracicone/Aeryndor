-- ============================================================
-- Aeryndor — Migrazione 002: distingue città da altri luoghi
-- Esegui su: Supabase Dashboard → SQL Editor
-- ============================================================

-- ── 1. Aggiunge colonna location_type alla tabella cities ────────────────────

ALTER TABLE cities
  ADD COLUMN IF NOT EXISTS location_type TEXT NOT NULL DEFAULT 'city'
  CHECK (location_type IN ('city', 'place'));

-- ── 2. Inserisce "Villaggio del Lago Erkan" come luogo ───────────────────────

INSERT INTO cities (id, name, description, map_image_url, pin_x, pin_y, location_type)
VALUES (
  'villaggio-lago-erkan',
  'Villaggio del Lago Erkan',
  '',
  'https://ljnpmcstyaeoiihvlwsc.supabase.co/storage/v1/object/public/assets/images/extra/villaggio-di-erkan.jpg',
  0.5, 0.5,
  'place'
)
ON CONFLICT (id) DO UPDATE
  SET name          = EXCLUDED.name,
      map_image_url = EXCLUDED.map_image_url,
      location_type = EXCLUDED.location_type;

-- ── 3. Sposta l'extra content da 'altri-luoghi' al nuovo ID ─────────────────

UPDATE extra_contents
  SET city_id = 'villaggio-lago-erkan'
  WHERE city_id = 'altri-luoghi';

-- ── 4. Elimina il vecchio segnaposto 'altri-luoghi' ──────────────────────────
-- (la FK su npcs ha ON DELETE CASCADE, ma non ci sono NPC collegati)

DELETE FROM cities WHERE id = 'altri-luoghi';
