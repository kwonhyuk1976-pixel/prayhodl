

CREATE TABLE IF NOT EXISTS wishes (
id INTEGER PRIMARY KEY AUTOINCREMENT,
guest_id TEXT NOT NULL,
country TEXT NOT NULL,
text TEXT NOT NULL,
warmth_count INTEGER DEFAULT 0,
is_premium INTEGER DEFAULT 0,
created_at INTEGER NOT NULL,
expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wishes_expires ON wishes(expires_at);
