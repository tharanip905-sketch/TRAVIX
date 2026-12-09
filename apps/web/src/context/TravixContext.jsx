import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getThemeById } from '@travix/shared';
import {
  getAllRecords,
  putRecord,
  deleteRecord,
  clearStore,
  getSetting,
  setSetting,
} from '../services/storage';

const TravixContext = createContext(null);

const DEFAULT_SETTINGS = {
  themeId: 'deep-sea',
  lightMode: false,
  language: 'en',
  precision: 6,
  defaultCurrency: 'INR',
  notificationsEnabled: true,
  rateAlertsEnabled: true,
  saveHistoryAutomatically: true,
  analyticsOptIn: false,
  locationOnDemandOnly: true,
  userName: 'Navigator',
  userTag: 'TRAVIX Explorer',
  cloudSyncEnabled: false,
  cloudSyncEndpoint: '',
};

const DEFAULT_FAVOURITES = [
  { id: 'fav-len', type: 'unit', title: 'Length: Meters → Feet', categoryId: 'length', from: 'm', to: 'ft', route: '/units?cat=length' },
  { id: 'fav-cur', type: 'currency', title: 'Currency: USD → INR', from: 'USD', to: 'INR', route: '/currency' },
  { id: 'fav-temp', type: 'unit', title: 'Temperature: °C → °F', categoryId: 'temperature', from: 'C', to: 'F', route: '/units?cat=temperature' },
  { id: 'fav-emi', type: 'finance', title: 'EMI Calculator', toolId: 'emi', route: '/finance?calc=emi' },
];

export function TravixProvider({ children }) {
  const [settings, setSettingsState] = useState(DEFAULT_SETTINGS);
  const [history, setHistory] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [customUnits, setCustomUnits] = useState([]);
  const [customCurrencies, setCustomCurrencies] = useState([]);
  const [rateAlerts, setRateAlerts] = useState([]);
  const [places, setPlaces] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-welcome',
      title: 'TRAVIX Ready',
      message: '87 unit categories, 145 currencies, 48 tools, 20 finance & 22 math engines online.',
      time: new Date().toISOString(),
      read: false,
    },
  ]);
  const [recentTools, setRecentTools] = useState([]);
  const [ready, setReady] = useState(false);

  const applyThemeVars = useCallback((themeId, lightMode) => {
    const theme = getThemeById(themeId);
    const root = document.documentElement;
    root.style.setProperty('--travix-primary', theme.primary);
    root.style.setProperty('--travix-secondary', theme.secondary);
    root.style.setProperty('--travix-glow', theme.accentGlow);

    if (lightMode) {
      root.classList.add('light-mode');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light-mode');
      root.classList.add('dark');
      root.style.setProperty('--travix-bg-start', theme.bgStart);
      root.style.setProperty('--travix-bg-mid', theme.bgMid);
      root.style.setProperty('--travix-bg-end', theme.bgEnd);
      root.style.setProperty('--travix-card', theme.cardBg);
      root.style.setProperty('--travix-text', theme.text);
      root.style.setProperty('--travix-muted', theme.muted);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const [savedSettings, savedHist, savedFavs, savedUnits, savedCurr, savedAlerts, savedPlaces, savedRecent] =
        await Promise.all([
          getSetting('settings', DEFAULT_SETTINGS),
          getAllRecords('history'),
          getAllRecords('favourites'),
          getAllRecords('customUnits'),
          getAllRecords('customCurrencies'),
          getAllRecords('rateAlerts'),
          getAllRecords('places'),
          getSetting('recentTools', []),
        ]);

      if (!mounted) return;
      const mergedSettings = { ...DEFAULT_SETTINGS, ...(savedSettings || {}) };
      setSettingsState(mergedSettings);
      applyThemeVars(mergedSettings.themeId, mergedSettings.lightMode);

      const sortedHist = [...(savedHist || [])].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setHistory(sortedHist);

      if (!savedFavs || savedFavs.length === 0) {
        for (const fav of DEFAULT_FAVOURITES) {
          await putRecord('favourites', fav);
        }
        setFavourites(DEFAULT_FAVOURITES);
      } else {
        setFavourites(savedFavs);
      }

      setCustomUnits(savedUnits || []);
      setCustomCurrencies(savedCurr || []);
      setRateAlerts(savedAlerts || []);
      setPlaces(savedPlaces || []);
      setRecentTools(savedRecent || []);
      setReady(true);
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, [applyThemeVars]);

  const updateSettings = useCallback(
    async (patch) => {
      setSettingsState((prev) => {
        const next = { ...prev, ...patch };
        applyThemeVars(next.themeId, next.lightMode);
        setSetting('settings', next);
        return next;
      });
    },
    [applyThemeVars]
  );

  const addHistory = useCallback(
    async (entry) => {
      if (!settings.saveHistoryAutomatically) return;
      const item = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        ...entry,
      };
      setHistory((prev) => [item, ...prev]);
      await putRecord('history', item);
      return item;
    },
    [settings.saveHistoryAutomatically]
  );

  const removeHistoryItem = useCallback(async (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    await deleteRecord('history', id);
  }, []);

  const clearAllHistory = useCallback(async () => {
    setHistory([]);
    await clearStore('history');
  }, []);

  const toggleFavourite = useCallback(
    async (favItem) => {
      const exists = favourites.find((f) => f.id === favItem.id);
      if (exists) {
        setFavourites((prev) => prev.filter((f) => f.id !== favItem.id));
        await deleteRecord('favourites', favItem.id);
        return false;
      } else {
        const record = { ...favItem, addedAt: Date.now() };
        setFavourites((prev) => [record, ...prev]);
        await putRecord('favourites', record);
        return true;
      }
    },
    [favourites]
  );

  const addCustomUnit = useCallback(async (unit) => {
    const record = { id: `cu-${Date.now()}`, ...unit };
    setCustomUnits((prev) => [...prev, record]);
    await putRecord('customUnits', record);
    return record;
  }, []);

  const removeCustomUnit = useCallback(async (id) => {
    setCustomUnits((prev) => prev.filter((u) => u.id !== id));
    await deleteRecord('customUnits', id);
  }, []);

  const addCustomCurrency = useCallback(async (currency) => {
    const record = { id: `cc-${currency.code}`, ...currency };
    setCustomCurrencies((prev) => {
      const filtered = prev.filter((c) => c.code !== currency.code);
      return [...filtered, record];
    });
    await putRecord('customCurrencies', record);
    return record;
  }, []);

  const removeCustomCurrency = useCallback(async (id) => {
    setCustomCurrencies((prev) => prev.filter((c) => c.id !== id));
    await deleteRecord('customCurrencies', id);
  }, []);

  const addRateAlert = useCallback(async (alert) => {
    const record = { id: `alert-${Date.now()}`, active: true, createdAt: Date.now(), ...alert };
    setRateAlerts((prev) => [record, ...prev]);
    await putRecord('rateAlerts', record);
    return record;
  }, []);

  const removeRateAlert = useCallback(async (id) => {
    setRateAlerts((prev) => prev.filter((a) => a.id !== id));
    await deleteRecord('rateAlerts', id);
  }, []);

  const savePlace = useCallback(async (place) => {
    const record = {
      id: place.id || `place-${Date.now()}`,
      timestamp: Date.now(),
      ...place,
    };
    setPlaces((prev) => {
      const filtered = prev.filter((p) => p.id !== record.id);
      return [record, ...filtered];
    });
    await putRecord('places', record);
    return record;
  }, []);

  const removePlace = useCallback(async (id) => {
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    await deleteRecord('places', id);
  }, []);

  const recordRecentTool = useCallback(async (tool) => {
    setRecentTools((prev) => {
      const next = [{ ...tool, timestamp: Date.now() }, ...prev.filter((t) => t.id !== tool.id)].slice(0, 12);
      setSetting('recentTools', next);
      return next;
    });
  }, []);

  const pushNotification = useCallback(
    (title, message) => {
      if (!settings.notificationsEnabled) return;
      setNotifications((prev) => [
        { id: `notif-${Date.now()}`, title, message, time: new Date().toISOString(), read: false },
        ...prev.slice(0, 29),
      ]);
    },
    [settings.notificationsEnabled]
  );

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        app: 'TRAVIX',
        version: 1,
        exportedAt: new Date().toISOString(),
        settings,
        history,
        favourites,
        customUnits,
        customCurrencies,
        rateAlerts,
        places,
        recentTools,
      },
      null,
      2
    );
  }, [settings, history, favourites, customUnits, customCurrencies, rateAlerts, places, recentTools]);

  const restoreBackupJson = useCallback(
    async (jsonString) => {
      const parsed = JSON.parse(jsonString);
      if (!parsed || parsed.app !== 'TRAVIX') {
        throw new Error('Invalid TRAVIX backup file');
      }
      if (parsed.settings) await updateSettings(parsed.settings);
      if (Array.isArray(parsed.history)) {
        await clearStore('history');
        for (const h of parsed.history) await putRecord('history', h);
        setHistory(parsed.history);
      }
      if (Array.isArray(parsed.favourites)) {
        await clearStore('favourites');
        for (const f of parsed.favourites) await putRecord('favourites', f);
        setFavourites(parsed.favourites);
      }
      if (Array.isArray(parsed.customUnits)) {
        await clearStore('customUnits');
        for (const u of parsed.customUnits) await putRecord('customUnits', u);
        setCustomUnits(parsed.customUnits);
      }
      if (Array.isArray(parsed.customCurrencies)) {
        await clearStore('customCurrencies');
        for (const c of parsed.customCurrencies) await putRecord('customCurrencies', c);
        setCustomCurrencies(parsed.customCurrencies);
      }
      if (Array.isArray(parsed.rateAlerts)) {
        await clearStore('rateAlerts');
        for (const a of parsed.rateAlerts) await putRecord('rateAlerts', a);
        setRateAlerts(parsed.rateAlerts);
      }
      if (Array.isArray(parsed.places)) {
        await clearStore('places');
        for (const p of parsed.places) await putRecord('places', p);
        setPlaces(parsed.places);
      }
      if (Array.isArray(parsed.recentTools)) {
        await setSetting('recentTools', parsed.recentTools);
        setRecentTools(parsed.recentTools);
      }
      pushNotification('Backup Restored', 'All settings, history, favourites and custom records were restored.');
    },
    [updateSettings, pushNotification]
  );

  return (
    <TravixContext.Provider
      value={{
        ready,
        settings,
        updateSettings,
        history,
        addHistory,
        removeHistoryItem,
        clearAllHistory,
        favourites,
        toggleFavourite,
        customUnits,
        addCustomUnit,
        removeCustomUnit,
        customCurrencies,
        addCustomCurrency,
        removeCustomCurrency,
        rateAlerts,
        addRateAlert,
        removeRateAlert,
        places,
        savePlace,
        removePlace,
        recentTools,
        recordRecentTool,
        notifications,
        pushNotification,
        markNotificationsRead,
        exportBackupJson,
        restoreBackupJson,
      }}
    >
      {children}
    </TravixContext.Provider>
  );
}

export function useTravix() {
  const ctx = useContext(TravixContext);
  if (!ctx) throw new Error('useTravix must be used within TravixProvider');
  return ctx;
}
