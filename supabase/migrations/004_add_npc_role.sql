-- Aggiunge il campo "role" alla tabella npcs.
-- Breve titolo/ruolo del personaggio (es. "Comandante delle Legioni del Gelo").
-- Mostrato nelle card NPC e nella pagina dettaglio.

ALTER TABLE npcs ADD COLUMN role TEXT;
