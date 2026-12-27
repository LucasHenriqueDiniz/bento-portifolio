-- What was given on the Ko-fi pages of the projects with a goal. Only what the count needs: who gave,
-- their e-mail and their message stay on Ko-fi.
CREATE TABLE IF NOT EXISTS tips (
  id         TEXT PRIMARY KEY, -- Ko-fi's id of the payment: a notice sent twice counts once.
  cause      TEXT NOT NULL,
  cents      INTEGER NOT NULL,
  counted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Given to heartopia.guide before there was a counter.
INSERT OR IGNORE INTO tips (id, cause, cents) VALUES ('before-the-counter', 'heartopia', 1000);
