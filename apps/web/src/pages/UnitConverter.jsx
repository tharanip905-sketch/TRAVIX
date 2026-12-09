import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  Search,
  Copy,
  Check,
  RotateCcw,
  Star,
  Save,
  Info,
  WifiOff,
  SlidersHorizontal,
} from 'lucide-react';
import {
  UNIT_CATEGORIES,
  UNIT_GROUPS,
  getCategoryById,
  convertUnitValue,
} from '@travix/shared';
import { useTravix } from '../context/TravixContext';

export function UnitConverter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { customUnits, favourites, toggleFavourite, addHistory, recordRecentTool } = useTravix();

  const initialCatId = searchParams.get('cat') || 'length';
  const [selectedCatId, setSelectedCatId] = useState(initialCatId);
  const [catSearch, setCatSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');

  const category = useMemo(() => getCategoryById(selectedCatId), [selectedCatId]);

  const availableUnits = useMemo(() => {
    const extra = customUnits.filter((cu) => cu.categoryId === category.id);
    return [...category.units, ...extra];
  }, [category, customUnits]);

  const [inputVal, setInputVal] = useState('1');
  const [fromId, setFromId] = useState(availableUnits[0]?.id || '');
  const [toId, setToId] = useState(availableUnits[1]?.id || availableUnits[0]?.id || '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('cat');
    if (paramCat && paramCat !== selectedCatId) {
      setSelectedCatId(paramCat);
    }
  }, [searchParams, selectedCatId]);

  useEffect(() => {
    const units = [...category.units, ...customUnits.filter((cu) => cu.categoryId === category.id)];
    setFromId(units[0]?.id || '');
    setToId(units[1]?.id || units[0]?.id || '');
    setInputVal(category.kind === 'radix' ? '255' : '1');
    recordRecentTool({ id: `unit-${category.id}`, name: category.name, route: `/units?cat=${category.id}` });
  }, [category, customUnits, recordRecentTool]);

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return UNIT_CATEGORIES.filter((cat) => {
      const groupOk = selectedGroup === 'All' || cat.group === selectedGroup;
      const textOk =
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.group.toLowerCase().includes(q) ||
        cat.units.some((u) => u.name.toLowerCase().includes(q) || u.symbol.toLowerCase().includes(q));
      return groupOk && textOk;
    });
  }, [catSearch, selectedGroup]);

  const result = useMemo(
    () => convertUnitValue(inputVal, fromId, toId, category, customUnits),
    [inputVal, fromId, toId, category, customUnits]
  );

  const allUnitOutputs = useMemo(() => {
    if (!inputVal || result.error) return [];
    return availableUnits.map((unit) => ({
      unit,
      res: convertUnitValue(inputVal, fromId, unit.id, category, customUnits),
    }));
  }, [inputVal, fromId, availableUnits, category, customUnits, result.error]);

  const favId = `fav-unit-${category.id}-${fromId}-${toId}`;
  const isFavourite = favourites.some((f) => f.id === favId);

  const handleSelectCategory = (catId) => {
    setSelectedCatId(catId);
    setSearchParams({ cat: catId });
  };

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const handleClear = () => {
    setInputVal('');
  };

  const handleCopy = async () => {
    if (!result.text) return;
    try {
      await navigator.clipboard.writeText(`${result.text} ${result.toUnit?.symbol || ''}`.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSaveHistory = async () => {
    if (!result.text || result.error) return;
    await addHistory({
      type: 'unit',
      category: category.name,
      summary: `${inputVal} ${result.fromUnit?.symbol} → ${result.text} ${result.toUnit?.symbol}`,
      result: result.formula,
    });
  };

  const handleToggleFav = async () => {
    await toggleFavourite({
      id: favId,
      type: 'unit',
      title: `${category.name}: ${result.fromUnit?.symbol} → ${result.toUnit?.symbol}`,
      categoryId: category.id,
      from: fromId,
      to: toId,
      route: `/units?cat=${category.id}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <ArrowLeftRight className="h-5 w-5" />
            </span>
            Unit Converter
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            All 87 scientific, engineering, plumbing, medical, cooking &amp; everyday categories.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/35 text-xs font-semibold text-[#00D4FF]">
          <WifiOff className="h-3.5 w-3.5" /> 100% Offline Ready • {UNIT_CATEGORIES.length} Categories
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Browser Sidebar */}
        <aside className="lg:col-span-4 travix-glass rounded-2xl p-4 flex flex-col gap-3 max-h-[680px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
            <input
              type="text"
              value={catSearch}
              onChange={(e) => setCatSearch(e.target.value)}
              placeholder="Search 87 categories or units..."
              aria-label="Search unit categories"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#00D4FF] shrink-0" />
            {['All', ...UNIT_GROUPS].map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setSelectedGroup(grp)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition ${
                  selectedGroup === grp
                    ? 'bg-[#00D4FF] text-[#020024] font-bold'
                    : 'bg-white/5 text-[var(--travix-muted)] hover:text-white'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredCategories.map((cat, idx) => {
              const active = cat.id === category.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#00D4FF]/20 border border-[#00D4FF]/55 text-white'
                      : 'hover:bg-white/5 border border-transparent text-[var(--travix-muted)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate text-[var(--travix-text)]">{cat.name}</div>
                    <div className="text-[11px] opacity-75 truncate">{cat.group}</div>
                  </div>
                  <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-white/10 shrink-0">
                    {cat.units.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Converter Panel */}
        <div className="lg:col-span-8 space-y-5">
          <section className="travix-glass rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                  {category.group}
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold">{category.name}</h2>
                <p className="text-xs text-[var(--travix-muted)] mt-0.5">{category.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleFav}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                    isFavourite
                      ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF]'
                      : 'border-white/15 text-[var(--travix-muted)] hover:border-[#00D4FF]/50'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFavourite ? 'fill-[#00D4FF]' : ''}`} />
                  {isFavourite ? 'Favourited' : 'Favourite'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveHistory}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF]/20 transition inline-flex items-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" /> Save History
                </button>
              </div>
            </div>

            {/* Input & Output Controls */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
              <div className="md:col-span-5 space-y-2">
                <label className="block text-xs font-semibold text-[var(--travix-muted)]" htmlFor="unit-input">
                  Input Value
                </label>
                <input
                  id="unit-input"
                  type={category.kind === 'radix' ? 'text' : 'number'}
                  step="any"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Enter value..."
                  className="w-full px-4 py-3 rounded-xl font-mono-num text-lg travix-input"
                />
                <select
                  aria-label="From unit"
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm travix-input"
                >
                  {availableUnits.map((u) => (
                    <option key={u.id} value={u.id} className="bg-[#071B36] text-white">
                      {u.name} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-1 flex md:flex-col items-center justify-center gap-2 py-1">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="travix-btn-glow p-3 rounded-xl"
                  title="Swap units"
                  aria-label="Swap units"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-2.5 rounded-xl border border-white/15 text-[var(--travix-muted)] hover:text-white hover:border-[#00D4FF]/40 transition"
                  title="Clear value"
                  aria-label="Clear value"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="md:col-span-5 space-y-2">
                <label className="block text-xs font-semibold text-[var(--travix-muted)]">Converted Result</label>
                <div className="relative">
                  <div
                    className={`w-full px-4 py-3 pr-12 rounded-xl font-mono-num text-lg border ${
                      result.error
                        ? 'border-amber-400/60 bg-amber-950/30 text-amber-300'
                        : 'border-[#00D4FF]/45 bg-[#020024]/70 text-[#00D4FF] font-bold'
                    } min-h-[52px] flex items-center overflow-x-auto`}
                  >
                    {result.text || '0'}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#00D4FF]/15 text-[#00D4FF] hover:bg-[#00D4FF]/30 transition"
                    title="Copy result"
                    aria-label="Copy result"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                <select
                  aria-label="To unit"
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm travix-input"
                >
                  {availableUnits.map((u) => (
                    <option key={u.id} value={u.id} className="bg-[#071B36] text-white">
                      {u.name} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Conversion Formula */}
            <div className="rounded-xl bg-[#020024]/60 border border-[#00D4FF]/20 px-4 py-3 flex items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF] shrink-0">
                Formula
              </span>
              <span className="font-mono-num text-xs sm:text-sm text-[var(--travix-text)]">{result.formula}</span>
            </div>

            {/* Unit Information Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[result.fromUnit, result.toUnit].map(
                (unit, idx) =>
                  unit && (
                    <div key={`${unit.id}-${idx}`} className="travix-card-gradient rounded-xl p-3.5 flex gap-2.5">
                      <Info className="h-4 w-4 text-[#00D4FF] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold">
                          {unit.name} ({unit.symbol})
                        </div>
                        <div className="text-xs text-[var(--travix-muted)] mt-0.5">
                          {unit.info || 'Custom user-defined unit.'}
                        </div>
                      </div>
                    </div>
                  )
              )}
            </div>
          </section>

          {/* All Units Quick Comparison */}
          <section className="travix-glass rounded-2xl p-5">
            <h3 className="font-display font-semibold text-base mb-3">
              Instant Comparison Across All {category.name} Units
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {allUnitOutputs.map(({ unit, res }) => (
                <div
                  key={unit.id}
                  className="travix-card-gradient rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-xs text-[var(--travix-muted)] truncate">{unit.name}</span>
                  <span className="font-mono-num text-xs font-bold text-[#00D4FF] truncate">
                    {res.text} {unit.symbol}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
