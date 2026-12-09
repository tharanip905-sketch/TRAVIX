import * as SQLite from 'expo-sqlite';

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabaseAsync('travix.db');
  await dbInstance.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS history (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT,
      category TEXT,
      summary TEXT,
      result TEXT,
      timestamp INTEGER
    );
    CREATE TABLE IF NOT EXISTS favourites (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT,
      title TEXT,
      payload TEXT,
      addedAt INTEGER
    );
    CREATE TABLE IF NOT EXISTS places (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT,
      lat REAL,
      lng REAL,
      isFavourite INTEGER DEFAULT 0,
      timestamp INTEGER
    );
    CREATE TABLE IF NOT EXISTS kv (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT
    );
  `);
  return dbInstance;
}

export async function loadKv(key, fallback = null) {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT value FROM kv WHERE key = ?', [key]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value);
  } catch {
    return fallback;
  }
}

export async function saveKv(key, value) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', [key, JSON.stringify(value)]);
}

export async function getHistoryRows() {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM history ORDER BY timestamp DESC');
}

export async function insertHistoryRow(row) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO history (id, type, category, summary, result, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
    [row.id, row.type || '', row.category || '', row.summary || '', row.result || '', row.timestamp || Date.now()]
  );
}

export async function deleteHistoryRow(id) {
  const db = await getDb();
  await db.runAsync('DELETE FROM history WHERE id = ?', [id]);
}

export async function clearHistoryRows() {
  const db = await getDb();
  await db.runAsync('DELETE FROM history');
}

export async function getFavouriteRows() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT * FROM favourites ORDER BY addedAt DESC');
  return rows.map((r) => ({ ...r, payload: r.payload ? JSON.parse(r.payload) : {} }));
}

export async function toggleFavouriteRow(fav) {
  const db = await getDb();
  const existing = await db.getFirstAsync('SELECT id FROM favourites WHERE id = ?', [fav.id]);
  if (existing) {
    await db.runAsync('DELETE FROM favourites WHERE id = ?', [fav.id]);
    return false;
  }
  await db.runAsync(
    'INSERT OR REPLACE INTO favourites (id, type, title, payload, addedAt) VALUES (?, ?, ?, ?, ?)',
    [fav.id, fav.type || '', fav.title || '', JSON.stringify(fav.payload || {}), Date.now()]
  );
  return true;
}

export async function getPlaceRows() {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM places ORDER BY timestamp DESC');
}

export async function savePlaceRow(place) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO places (id, name, lat, lng, isFavourite, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
    [place.id, place.name, place.lat, place.lng, place.isFavourite ? 1 : 0, Date.now()]
  );
}
