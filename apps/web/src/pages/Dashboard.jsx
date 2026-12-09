import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Coins,
  Navigation,
  Calculator,
  Wrench,
  Landmark,
  Sigma,
  History,
  Star,
  Settings,
  Search,
  Sparkles,
  Compass,
  Clock,
  ChevronRight,
  Delete,
  Equal,
  Zap,
  Ruler,
  Scale,
  Thermometer,
  Gauge,
  Droplets,
  Cpu,
} from 'lucide-react';
import { TravixLogo } from '../components/TravixLogo';
import { useTravix } from '../context/TravixContext';

const CATEGORY_CARDS = [
  {
    title: 'Unit Converter',
    badge: '87 Categories',
    desc: 'Length, Mass, Temp, Electrical, Plumbing, Medical, Cooking & Science',
    to: '/units',
    icon: ArrowLeftRight,
  },
  {
    title: 'Currency Converter',
    badge: '145 Currencies',
    desc: 'Live FX rates, INR default, Gold & Silver rates, 7D/30D/1Y charts',
    to: '/currency',
    icon: Coins,
  },
  {
    title: 'GPS Navigation',
    badge: 'Maps & Routes',
    desc: 'Coordinates, interactive map, walking/driving routes & Google Maps',
    to: '/navigation',
    icon: Navigation,
  },
  {
    title: 'Calculator',
    badge: 'Basic & Sci',
    desc: 'Expression solver, trig, logs, roots, memory & full history',
    to: '/calculator',
    icon: Calculator,
  },
  {
    title: '48 Handy Tools',
    badge: '48 Utilities',
    desc: 'Resistor, Periodic Table, Compass, Bubble Level, Stopwatch, Morse...',
    to: '/tools',
    icon: Wrench,
  },
  {
    title: 'Finance Suite',
    badge: '20 Calculators',
    desc: 'Loan, EMI, SIP, CAGR, ROI, Tax, Mortgage, Inflation & Break-even',
    to: '/finance',
    icon: Landmark,
  },
  {
    title: 'Mathematics',
    badge: '22 Calculators',
    desc: 'Algebra, Quadratic, Statistics, GCD/LCM, Probability, Geometry',
    to: '/math',
    icon: Sigma,
  },
  {
    title: 'History & Exports',
    badge: 'PDF / CSV / JSON',
    desc: 'Unlimited searchable history, batch converter, custom units & backup',
    to: '/profile',
    icon: History,
  },
];

const FEATURED_CONVERSIONS = [
  { label: 'Length', sub: 'm ↔ ft / km / mi', cat: 'length', icon: Ruler },
  { label: 'Weight & Mass', sub: 'kg ↔ lb / g / oz', cat: 'mass', icon: Scale },
  { label: 'Temperature', sub: '°C ↔ °F / K', cat: 'temperature', icon: Thermometer },
  { label: 'Speed', sub: 'km/h ↔ mph / m/s', cat: 'speed', icon: Gauge },
  { label: 'Volume', sub: 'L ↔ gal / mL', cat: 'volume', icon: Droplets },
  { label: 'Data Storage', sub: 'GB ↔ MB / TiB', cat: 'data-storage', icon: Cpu },
];

export function Dashboard() {
  const { favourites, history, recentTools, settings } = useTravix();
  const navigate = useNavigate();

  // Dashboard module filter search
  const [filterText, setFilterText] = useState('');

  // Quick Calculator state (basic safe evaluation)
  const [calcExpr, setCalcExpr] = useState('1250 * 1.18');
  const [calcError, setCalcError] = useState('');

  const quickCalcResult = useMemo(() => {
    try {
      const cleaned = calcExpr.replace(/[^0-9+\-*/().%\s]/g, '');
      if (!cleaned.trim()) return '0';
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${cleaned})`)();
      if (typeof val !== 'number' || !Number.isFinite(val)) return 'Error';
      setCalcError('');
      return Number(val.toFixed(6)).toString();
    } catch {
      return '...';
    }
  }, [calcExpr]);

  const filteredCards = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return CATEGORY_CARDS;
    return CATEGORY_CARDS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.badge.toLowerCase().includes(q)
    );
  }, [filterText]);

  const handleQuickButton = (key) => {
    if (key === 'C') {
      setCalcExpr('');
      setCalcError('');
    } else if (key === 'DEL') {
      setCalcExpr((prev) => prev.slice(0, -1));
    } else if (key === '=') {
      if (quickCalcResult !== '...' && quickCalcResult !== 'Error') {
        setCalcExpr(quickCalcResult);
      } else {
        setCalcError('Invalid expression');
      }
    } else {
      setCalcExpr((prev) => prev + key);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="travix-glass rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#00D4FF]/15 blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <TravixLogo />
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, <span className="text-[#00D4FF]">{settings.userName}</span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--travix-muted)] max-w-2xl">
              Precision telemetry workspace combining 87 unit categories, 145 world currencies, interactive GPS navigation,
              scientific calculators, 48 handy tools, 20 finance &amp; 22 math engines.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/units"
                className="travix-btn-glow px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2"
              >
                <Zap className="h-4 w-4" /> Open Unit Converter
              </Link>
              <Link
                to="/currency"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF]/20 transition inline-flex items-center gap-2"
              >
                <Coins className="h-4 w-4" /> Currency ({settings.defaultCurrency})
              </Link>
              <Link
                to="/settings"
                className="px-4 py-2.5 rounded-xl text-sm font-medium border border-white/15 hover:border-[#00D4FF]/40 text-[var(--travix-muted)] hover:text-white transition inline-flex items-center gap-2"
              >
                <Settings className="h-4 w-4" /> Themes (18)
              </Link>
            </div>
          </div>

          {/* GPS Navigation Shortcut Card */}
          <div className="travix-card-gradient rounded-2xl p-5 min-w-[260px] md:w-80 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
                  <Compass className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-base">GPS Navigation</h2>
                  <p className="text-xs text-[var(--travix-muted)]">On-demand location &amp; routes</p>
                </div>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/30">
                READY
              </span>
            </div>
            <p className="text-xs text-[var(--travix-muted)]">
              Location permission is requested only when you open GPS Navigation and choose to locate.
            </p>
            <button
              type="button"
              onClick={() => navigate('/navigation')}
              className="travix-btn-glow w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <Navigation className="h-4 w-4" /> Launch Navigator
            </button>
          </div>
        </div>
      </section>

      {/* Favourite Shortcuts & Quick Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Favourites + Featured Conversion Tools */}
        <div className="lg:col-span-7 space-y-6">
          {/* Favourite Shortcuts */}
          <section className="travix-glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-[#00D4FF]" />
                <h2 className="font-display font-semibold text-lg">Favourite Shortcuts</h2>
              </div>
              <Link to="/favourites" className="text-xs text-[#00D4FF] hover:underline flex items-center gap-1">
                Manage <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {favourites.length === 0 ? (
              <p className="text-sm text-[var(--travix-muted)]">
                No favourites pinned yet. Tap the star icon inside any converter or calculator to pin it here.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {favourites.slice(0, 6).map((fav) => (
                  <Link
                    key={fav.id}
                    to={fav.route || '/units'}
                    className="travix-card-gradient rounded-xl p-3.5 flex items-center justify-between hover:border-[#00D4FF]/60 transition group"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate group-hover:text-[#00D4FF] transition">
                        {fav.title}
                      </div>
                      <div className="text-xs text-[var(--travix-muted)] uppercase tracking-wider mt-0.5">
                        {fav.type}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#00D4FF] shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Featured Conversion Tools */}
          <section className="travix-glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#00D4FF]" />
                <h2 className="font-display font-semibold text-lg">Featured Conversion Tools</h2>
              </div>
              <Link to="/units" className="text-xs text-[#00D4FF] hover:underline flex items-center gap-1">
                All 87 Categories <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FEATURED_CONVERSIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.cat}
                    to={`/units?cat=${item.cat}`}
                    className="travix-card-gradient rounded-xl p-3.5 hover:border-[#00D4FF]/60 transition flex flex-col gap-2"
                  >
                    <div className="h-9 w-9 rounded-lg travix-icon-3d flex items-center justify-center text-[#00D4FF]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{item.label}</div>
                      <div className="text-[11px] text-[var(--travix-muted)]">{item.sub}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* Quick Calculator */}
        <section className="lg:col-span-5 travix-glass rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-[#00D4FF]" />
                <h2 className="font-display font-semibold text-lg">Quick Calculator</h2>
              </div>
              <Link to="/calculator" className="text-xs text-[#00D4FF] hover:underline flex items-center gap-1">
                Scientific Mode <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl bg-[#020024]/70 border border-[#00D4FF]/25 p-4 mb-3">
              <input
                type="text"
                value={calcExpr}
                onChange={(e) => setCalcExpr(e.target.value)}
                aria-label="Quick calculator expression"
                className="w-full bg-transparent text-right font-mono-num text-sm text-[var(--travix-muted)] focus:outline-none"
              />
              <div className="text-right font-mono-num text-2xl font-bold text-[#00D4FF] mt-1 truncate">
                = {quickCalcResult}
              </div>
              {calcError && <p className="text-xs text-amber-400 text-right mt-1">{calcError}</p>}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', 'DEL', '='].map(
                (key) => {
                  const isEqual = key === '=';
                  const isOp = ['/', '*', '-', '+', 'C', 'DEL'].includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleQuickButton(key)}
                      className={`py-2.5 rounded-xl font-mono-num text-sm font-semibold transition flex items-center justify-center ${
                        isEqual
                          ? 'travix-btn-glow'
                          : isOp
                          ? 'bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/30 hover:bg-[#00D4FF]/25'
                          : 'travix-card-gradient hover:border-[#00D4FF]/50'
                      }`}
                    >
                      {key === 'DEL' ? <Delete className="h-4 w-4" /> : key === '=' ? <Equal className="h-4 w-4" /> : key}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Category Cards with Dashboard Search Filter */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-xl">TRAVIX Modules</h2>
            <p className="text-xs text-[var(--travix-muted)]">All 8 core suites available offline and online</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter modules..."
              aria-label="Filter dashboard modules"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="travix-glass rounded-2xl p-5 hover:border-[#00D4FF]/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4 group"
              >
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-2xl travix-icon-3d flex items-center justify-center text-[#00D4FF] group-hover:scale-105 transition">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/30">
                    {card.badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base group-hover:text-[#00D4FF] transition">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[var(--travix-muted)] mt-1 leading-relaxed">{card.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="travix-glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#00D4FF]" />
            <h2 className="font-display font-semibold text-lg">Recent Activity</h2>
          </div>
          <Link to="/history" className="text-xs text-[#00D4FF] hover:underline flex items-center gap-1">
            Full History ({history.length}) <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {history.length === 0 && recentTools.length === 0 ? (
          <p className="text-sm text-[var(--travix-muted)]">
            Your conversions, currency checks, calculations, and tool runs will appear here automatically.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.slice(0, 6).map((item) => (
              <div key={item.id} className="travix-card-gradient rounded-xl p-3.5 flex flex-col justify-between gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                    {item.category || item.type}
                  </span>
                  <span className="text-[10px] text-[var(--travix-muted)]">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="text-sm font-semibold truncate">{item.summary || item.expression}</div>
                {item.result && (
                  <div className="text-xs font-mono-num text-[var(--travix-muted)] truncate">{item.result}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
