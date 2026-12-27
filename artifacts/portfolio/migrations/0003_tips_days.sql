-- Every dollar buys time by itself, with no goal to wait for. Each gift keeps the days it bought at the price of its
-- day, so a new price does not change what was already given.
ALTER TABLE tips ADD COLUMN days REAL NOT NULL DEFAULT 0;

-- Ko-fi showed this one as half of what a month asked for.
UPDATE tips SET days = 15 WHERE id = 'before-the-counter';
