const DB_NAME = 'travix_db';
const DB_VERSION = 1;
const STORES = ['history', 'favourites', 'customUnits', 'customCurrencies', 'rateAlerts', 'places', 'kv'];

let dbPromise = null;

function openDB() {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        STORES.forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            if (store === 'kv') {
              db.createObjectStore(store, { keyPath: 'key' });
            } else {
              db.createObjectStore(store, { keyPath: 'id' });
            }
          }
        });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function lsGet(key, fallback) {
  try {
    const raw = window.localStorage.getItem(`travix_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    window.localStorage.setItem(`travix_${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export async function getAllRecords(storeName) {
  const db = await openDB();
  if (!db) return lsGet(storeName, []);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve(lsGet(storeName, []));
    } catch {
      resolve(lsGet(storeName, []));
    }
  });
}

export async function putRecord(storeName, record) {
  const db = await openDB();
  if (!db) {
    const current = lsGet(storeName, []);
    const idx = current.findIndex((item) => item.id === record.id);
    if (idx >= 0) current[idx] = record;
    else current.unshift(record);
    lsSet(storeName, current);
    return record;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => resolve(record);
    } catch {
      resolve(record);
    }
  });
}

export async function deleteRecord(storeName, id) {
  const db = await openDB();
  if (!db) {
    const current = lsGet(storeName, []).filter((item) => item.id !== id);
    lsSet(storeName, current);
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearStore(storeName) {
  const db = await openDB();
  if (!db) {
    lsSet(storeName, []);
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getSetting(key, fallback = null) {
  const db = await openDB();
  if (!db) return lsGet(`kv_${key}`, fallback);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('kv', 'readonly');
      const req = tx.objectStore('kv').get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : lsGet(`kv_${key}`, fallback));
      req.onerror = () => resolve(lsGet(`kv_${key}`, fallback));
    } catch {
      resolve(lsGet(`kv_${key}`, fallback));
    }
  });
}

export async function setSetting(key, value) {
  lsSet(`kv_${key}`, value);
  const db = await openDB();
  if (!db) return value;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put({ key, value });
      tx.oncomplete = () => resolve(value);
      tx.onerror = () => resolve(value);
    } catch {
      resolve(value);
    }
  });
}
