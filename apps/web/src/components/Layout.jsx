import React, { useState, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  ArrowLeftRight,
  Coins,
  Navigation,
  Calculator,
  Wrench,
  Landmark,
  Sigma,
  History,
  Star,
  User,
  Settings,
  Search,
  Bell,
  X,
  Sun,
  Moon,
  CheckCheck,
} from 'lucide-react';
import { TravixLogo } from './TravixLogo';
import { useTravix } from '../context/TravixContext';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/units', label: 'Unit Converter', icon: ArrowLeftRight },
  { to: '/currency', label: 'Currency', icon: Coins },
  { to: '/navigation', label: 'GPS Navigation', icon: Navigation },
  { to: '/calculator', label: 'Calculator', icon: Calculator },
  { to: '/tools', label: '48 Tools', icon: Wrench },
  { to: '/finance', label: 'Finance', icon: Landmark },
  { to: '/math', label: 'Mathematics', icon: Sigma },
  { to: '/history', label: 'History', icon: History },
  { to: '/favourites', label: 'Favourites', icon: Star },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const MOBILE_BOTTOM_TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/units', label: 'Units', icon: ArrowLeftRight },
  { to: '/currency', label: 'Currency', icon: Coins },
  { to: '/navigation', label: 'GPS', icon: Navigation },
  { to: '/calculator', label: 'Calc', icon: Calculator },
  { to: '/tools', label: 'Tools', icon: Wrench },
];

const QUICK_SEARCH_TARGETS = [
  { title: 'Unit Converter (87 Categories)', subtitle: 'Length, Mass, Temp, Plumbing, Medical, Cooking...', to: '/units' },
  { title: 'Currency Converter (145 Currencies)', subtitle: 'Live FX rates, INR default, Gold/Silver, Charts', to: '/currency' },
  { title: 'GPS Navigation & Maps', subtitle: 'Coordinates, Routes, Walking/Driving, Google Maps', to: '/navigation' },
  { title: 'Basic & Scientific Calculator', subtitle: 'Expressions, Trig, Log, Memory, History', to: '/calculator' },
  { title: '48 Handy Tools', subtitle: 'Resistor, Periodic Table, Compass, Level, Stopwatch...', to: '/tools' },
  { title: '20 Finance Calculators', subtitle: 'Loan, EMI, SIP, Tax, ROI, CAGR, Mortgage...', to: '/finance' },
  { title: '22 Mathematics Calculators', subtitle: 'Algebra, Quadratic, Stats, Probability, Geometry...', to: '/math' },
  { title: 'History & Favourites', subtitle: 'Searchable history, saved shortcuts', to: '/history' },
  { title: 'Exports, Backup & Custom Units', subtitle: 'PDF, CSV, JSON Backup, Batch Converter', to: '/profile' },
  { title: '18 Themes & Settings', subtitle: 'Light/Dark mode, Language, Privacy, About', to: '/settings' },
];

export function Layout({ children }) {
  const { settings, updateSettings, notifications, markNotificationsRead } = useTravix();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const navigate = useNavigate();

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return QUICK_SEARCH_TARGETS.filter(
      (item) => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 z-30 travix-glass border-r border-[#00D4FF]/20">
        <div className="p-5 border-b border-[#00D4FF]/15">
          <NavLink to="/" className="block">
            <TravixLogo />
          </NavLink>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#00D4FF]/20 text-[#00D4FF] border border-[#00D4FF]/45 shadow-[0_0_16px_rgba(0,212,255,0.2)]'
                      : 'text-[var(--travix-muted)] hover:text-[var(--travix-text)] hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#00D4FF]/15 text-xs text-[var(--travix-muted)] flex items-center justify-between">
          <span>v1.0 • Web + Android</span>
          <button
            type="button"
            onClick={() => updateSettings({ lightMode: !settings.lightMode })}
            className="p-2 rounded-lg border border-[#00D4FF]/25 hover:border-[#00D4FF] text-[#00D4FF] transition"
            aria-label={settings.lightMode ? 'Switch to dark mode' : 'Switch to light mode'}
            title={settings.lightMode ? 'Dark Mode' : 'Light Mode'}
          >
            {settings.lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen pb-20 lg:pb-6">
        {/* Top Header */}
        <header className="sticky top-0 z-20 travix-glass border-b border-[#00D4FF]/15 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="lg:hidden">
              <NavLink to="/">
                <TravixLogo compact showTagline={false} />
              </NavLink>
            </div>

            {/* Global Search */}
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setShowSearchDropdown(true)}
                onBlur={() => setTimeout(() => setShowSearchDropdown(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                placeholder="Search 87 unit categories, 145 currencies, 48 tools, finance, math..."
                aria-label="Global TRAVIX search"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm travix-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--travix-muted)] hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {showSearchDropdown && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl travix-glass p-2 shadow-2xl z-50 max-h-80 overflow-y-auto">
                  {searchResults.map((res) => (
                    <button
                      key={res.to}
                      type="button"
                      onMouseDown={() => {
                        navigate(res.to);
                        setSearchQuery('');
                        setShowSearchDropdown(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-[#00D4FF]/15 transition flex flex-col"
                    >
                      <span className="text-sm font-semibold text-[var(--travix-text)]">{res.title}</span>
                      <span className="text-xs text-[var(--travix-muted)]">{res.subtitle}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ lightMode: !settings.lightMode })}
                className="lg:hidden p-2.5 rounded-xl travix-card-gradient text-[#00D4FF]"
                aria-label="Toggle light or dark mode"
              >
                {settings.lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifs((v) => !v)}
                  className="relative p-2.5 rounded-xl travix-card-gradient text-[#00D4FF] hover:border-[#00D4FF] transition"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#00D4FF] text-[#020024] text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl travix-glass p-3 shadow-2xl z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#00D4FF]/20">
                      <span className="text-sm font-semibold">Notifications</span>
                      <button
                        type="button"
                        onClick={markNotificationsRead}
                        className="text-xs text-[#00D4FF] flex items-center gap-1 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Mark read
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs border ${
                            n.read
                              ? 'border-white/10 bg-white/5 opacity-75'
                              : 'border-[#00D4FF]/35 bg-[#00D4FF]/10'
                          }`}
                        >
                          <div className="font-semibold text-[var(--travix-text)]">{n.title}</div>
                          <div className="text-[var(--travix-muted)] mt-0.5">{n.message}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <NavLink
                to="/settings"
                className="p-2.5 rounded-xl travix-card-gradient text-[#00D4FF] hover:border-[#00D4FF] transition"
                aria-label="Settings"
              >
                <Settings className="h-4 w-4" />
              </NavLink>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 travix-glass border-t border-[#00D4FF]/25 px-2 py-1.5"
        aria-label="Mobile Bottom Navigation"
      >
        <div className="grid grid-cols-6 gap-1">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition ${
                    isActive ? 'text-[#00D4FF] bg-[#00D4FF]/15' : 'text-[var(--travix-muted)]'
                  }`
                }
              >
                <Icon className="h-4 w-4 mb-0.5" />
                <span className="truncate">{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
