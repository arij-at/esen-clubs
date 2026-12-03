-- =====================================================================
-- ESEN CLUBS — Seed: the 8 real ESEN clubs ONLY (from provided list)
-- No fake users, no fake events.
-- Apply after schema: mysql -u <user> -p <dbname> < database/schema/002_seed_clubs.sql
-- =====================================================================

INSERT IGNORE INTO clubs (name, description) VALUES
('Enactus ESEN Manouba', 'Innovate to elevate.'),
('Apollo ESEN', 'Where words end, music begins.'),
('GreenESEN', 'Agir ensemble. Penser autrement. Bâtir durablement.'),
('Joker ESEN', 'Le club des jeux de cartes et de stratégie de l''ESEN.'),
('EsenChessClub', 'Strategy × Creativity × Growth — We move ideas, people and perspectives, not just pieces.'),
('ESEN HIVE CLUB', 'Association de loisirs — Together we thrive.'),
('Esen Ambassadors', 'Les Ambassadeurs de l''ESEN — Plus qu''un titre, une mission.'),
('ESEN Microsoft Community', 'Innovate. Integrate. Inspire.');
