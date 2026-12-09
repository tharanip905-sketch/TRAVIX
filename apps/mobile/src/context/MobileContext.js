import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getThemeById } from '@travix/shared';
import {
  getHistoryRows,
  insertHistoryRow,
  deleteHistoryRow,
  clearHistoryRows,
  getFavouriteRows,
  toggleFavouriteRow,
  getPlaceRows,
  savePlaceRow,
  loadKv,
  saveKv,
} from '../services/sqlite';

const MobileContext = createContext(null);

const DEFAULT_SETTINGS = {
  themeId: 'deep-sea',
  lightMode: false,
  defaultCurrency: 'INR',
};

export function MobileProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [history, setHistory] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [places, setPlaces] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const [s, h, f, p] = await Promise.all([
          loadKv('settings', DEFAULT_SETTINGS),
          getHistoryRows(),
          getFavouriteRows(),
          getPlaceRows(),
        ]);
        if (!mounted) return;
        setSettings({ ...DEFAULT_SETTINGS, ...(s || {}) });
        setHistory(h || []);
        setFavourites(f || []);
        setPlaces(p || []);
      } catch {
        // Fallback silently on non-SQLite preview environments
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  const updateSettings = useCallback(async (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveKv('settings', next).catch(() => {});
      return next;
    });
  }, []);

  const addHistory = useCallback(async (entry) => {
    const row = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      ...entry,
    };
    setHistory((prev) => [row, ...prev]);
    await insertHistoryRow(row).catch(() => {});
  }, []);

  const removeHistory = useCallback(async (id) => {
    setHistory((prev) => prev.filter((x) => x.id !== id));
    await deleteHistoryRow(id).catch(() => {});
  }, []);

  const clearHistory = useCallback(async () => {
    setHistory([]);
    await clearHistoryRows().catch(() => {});
  }, []);

  const toggleFavourite = useCallback(async (fav) => {
    const added = await toggleFavouriteRow(fav).catch(() => false);
    const updated = await getFavouriteRows().catch(() => null);
    if (updated) setFavourites(updated);
    return added;
  }, []);

  const addPlace = useCallback(async (place) => {
    await savePlaceRow(place).catch(() => {});
    const updated = await getPlaceRows().catch(() => null);
    if (updated) setPlaces(updated);
  }, []);

  const theme = getThemeById(settings.themeId);

  return (
    <MobileContext.Provider
      value={{
        settings,
        updateSettings,
        theme,
        history,
        addHistory,
        removeHistory,
        clearHistory,
        favourites,
        toggleFavourite,
        places,
        addPlace,
      }}
    >
      {children}
    </MobileContext.Provider>
  );
}

export function useMobile() {
  const ctx = useContext(MobileContext);
  if (!ctx) throw new Error('useMobile must be used inside MobileProvider');
  return ctx;
}
