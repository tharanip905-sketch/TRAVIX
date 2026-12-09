import React from 'react';
import { Settings, Palette, Sun, Moon, Globe, Bell, Shield, Info } from 'lucide-react';
import { TRAVIX_THEMES } from '@travix/shared';
import { useTravix } from '../context/TravixContext';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ja', label: '日本語 (Japanese)' },
];

export function SettingsPage() {
  const { settings, updateSettings } = useTravix();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
            <Settings className="h-5 w-5" />
          </span>
          Themes &amp; Settings
        </h1>
        <p className="text-sm text-[var(--travix-muted)] mt-1">
          Personalize TRAVIX with 18 colour themes, light/dark modes, language, alerts &amp; privacy controls.
        </p>
      </div>

      {/* 18 Colour Themes */}
      <section className="travix-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#00D4FF]" /> 18 Colour Themes
          </h2>
          <button
            type="button"
            onClick={() => updateSettings({ lightMode: !settings.lightMode })}
            className="travix-btn-glow px-4 py-2 rounded-xl text-xs inline-flex items-center gap-2"
          >
            {settings.lightMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            {settings.lightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {TRAVIX_THEMES.map((theme) => {
            const active = settings.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => updateSettings({ themeId: theme.id })}
                className={`rounded-2xl p-3 text-left border transition ${
                  active
                    ? 'border-[#00D4FF] ring-2 ring-[#00D4FF]/40 bg-[#00D4FF]/15'
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className="flex gap-1.5 mb-2">
                  <span className="h-5 w-5 rounded-full border border-white/20" style={{ backgroundColor: theme.primary }} />
                  <span className="h-5 w-5 rounded-full border border-white/20" style={{ backgroundColor: theme.secondary }} />
                  <span className="h-5 w-5 rounded-full border border-white/20" style={{ backgroundColor: theme.bgStart }} />
                </div>
                <div className="text-xs font-semibold truncate">{theme.name}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Profile Name, Language, Notifications, Privacy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#00D4FF]" /> Regional &amp; Profile
          </h2>
          <label className="block text-xs space-y-1">
            <span className="text-[var(--travix-muted)]">Display Name</span>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) => updateSettings({ userName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl text-sm travix-input"
            />
          </label>
          <label className="block text-xs space-y-1">
            <span className="text-[var(--travix-muted)]">Language</span>
            <select
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl text-sm travix-input"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#071B36]">{l.label}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs space-y-1">
            <span className="text-[var(--travix-muted)]">Default Currency</span>
            <select
              value={settings.defaultCurrency}
              onChange={(e) => updateSettings({ defaultCurrency: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl text-sm travix-input"
            >
              {['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AED', 'AUD', 'CAD', 'SGD'].map((code) => (
                <option key={code} value={code} className="bg-[#071B36]">{code}</option>
              ))}
            </select>
          </label>
        </section>

        <section className="travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#00D4FF]" /> Notifications &amp; Privacy
          </h2>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span>Enable App Notifications</span>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => updateSettings({ notificationsEnabled: e.target.checked })}
                className="accent-[#00D4FF]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span>Exchange-Rate Target Alerts</span>
              <input
                type="checkbox"
                checked={settings.rateAlertsEnabled}
                onChange={(e) => updateSettings({ rateAlertsEnabled: e.target.checked })}
                className="accent-[#00D4FF]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span>Save Calculations to History Automatically</span>
              <input
                type="checkbox"
                checked={settings.saveHistoryAutomatically}
                onChange={(e) => updateSettings({ saveHistoryAutomatically: e.target.checked })}
                className="accent-[#00D4FF]"
              />
            </label>
            <div className="rounded-xl bg-[#020024]/60 border border-[#00D4FF]/20 p-3 flex gap-2 text-[var(--travix-muted)]">
              <Shield className="h-4 w-4 text-[#00D4FF] shrink-0 mt-0.5" />
              <span>
                Privacy-first: GPS location is only requested on user tap inside GPS Navigation. All unit, math &amp;
                finance engines run locally offline.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* About TRAVIX */}
      <section className="travix-glass rounded-2xl p-5 sm:p-6 space-y-2">
        <h2 className="font-display font-semibold text-lg flex items-center gap-2">
          <Info className="h-4 w-4 text-[#00D4FF]" /> About TRAVIX
        </h2>
        <p className="text-sm text-[var(--travix-muted)]">
          <strong className="text-white">TRAVIX — CONVERT • CALCULATE • NAVIGATE</strong> (v1.0.0)
        </p>
        <p className="text-xs text-[var(--travix-muted)]">
          Cross-platform Web &amp; Android application powered by shared logic: 87 Unit Categories, 145 World Currencies
          with Live FX &amp; Precious Metals, GPS Navigation &amp; OSRM/Google Maps, Basic &amp; Scientific Calculator,
          48 Handy Tools, 20 Finance Calculators, 22 Mathematics Calculators, and 18 Colour Themes.
        </p>
      </section>
    </div>
  );
}
