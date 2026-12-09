import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Landmark, Search, Star, Save } from 'lucide-react';
import { FINANCE_CALCULATORS } from '@travix/shared';
import { useTravix } from '../context/TravixContext';

export function FinancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favourites, toggleFavourite, addHistory } = useTravix();

  const [selectedId, setSelectedId] = useState(searchParams.get('calc') || FINANCE_CALCULATORS[0].id);
  const [query, setQuery] = useState('');

  const activeCalc = useMemo(
    () => FINANCE_CALCULATORS.find((c) => c.id === selectedId) || FINANCE_CALCULATORS[0],
    [selectedId]
  );

  const [inputs, setInputs] = useState(() =>
    Object.fromEntries(activeCalc.fields.map((f) => [f.key, String(f.defaultValue)]))
  );

  useEffect(() => {
    const p = searchParams.get('calc');
    if (p && p !== selectedId) setSelectedId(p);
  }, [searchParams, selectedId]);

  useEffect(() => {
    setInputs(Object.fromEntries(activeCalc.fields.map((f) => [f.key, String(f.defaultValue)])));
  }, [activeCalc]);

  const numericInputs = useMemo(() => {
    const out = {};
    for (const f of activeCalc.fields) {
      const v = parseFloat(inputs[f.key]);
      out[f.key] = Number.isFinite(v) ? v : 0;
    }
    return out;
  }, [activeCalc, inputs]);

  const result = useMemo(() => activeCalc.compute(numericInputs), [activeCalc, numericInputs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? FINANCE_CALCULATORS.filter((c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
      : FINANCE_CALCULATORS;
  }, [query]);

  const favId = `fav-fin-${activeCalc.id}`;
  const isFav = favourites.some((f) => f.id === favId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <Landmark className="h-5 w-5" />
            </span>
            Finance Suite
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            20 accurate financial calculators with formulas and result explanations.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/35 text-xs font-semibold text-[#00D4FF]">
          {FINANCE_CALCULATORS.length} Calculators
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 travix-glass rounded-2xl p-4 flex flex-col gap-3 max-h-[640px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 20 finance calculators..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
            />
          </div>
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedId(c.id);
                  setSearchParams({ calc: c.id });
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition ${
                  c.id === activeCalc.id
                    ? 'bg-[#00D4FF]/20 border border-[#00D4FF]/55 text-white'
                    : 'hover:bg-white/5 border border-transparent text-[var(--travix-muted)]'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--travix-text)]">{c.name}</div>
                <div className="text-[11px] opacity-75 truncate">{c.description}</div>
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 travix-glass rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#00D4FF]/15 pb-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{activeCalc.name}</h2>
              <p className="text-xs text-[var(--travix-muted)] mt-0.5">{activeCalc.description}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleFavourite({
                    id: favId,
                    type: 'finance',
                    title: activeCalc.name,
                    route: `/finance?calc=${activeCalc.id}`,
                  })
                }
                className={`px-3 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 ${
                  isFav ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF]' : 'border-white/15 text-[var(--travix-muted)]'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-[#00D4FF]' : ''}`} /> {isFav ? 'Favourited' : 'Pin'}
              </button>
              <button
                type="button"
                onClick={() =>
                  addHistory({
                    type: 'finance',
                    category: activeCalc.name,
                    summary: `${result.primaryLabel}: ${result.primaryValue}`,
                    result: result.explanation,
                  })
                }
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF] inline-flex items-center gap-1.5"
              >
                <Save className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeCalc.fields.map((f) => (
              <label key={f.key} className="space-y-1.5 text-xs font-semibold text-[var(--travix-muted)]">
                <span>{f.label}</span>
                <input
                  type="number"
                  step="any"
                  value={inputs[f.key] ?? ''}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num text-base text-[var(--travix-text)]"
                />
              </label>
            ))}
          </div>

          <div className="travix-card-gradient rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-[var(--travix-muted)]">{result.primaryLabel}</div>
              <div className="font-mono-num text-3xl font-bold text-[#00D4FF] mt-1">{result.primaryValue}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {result.metrics.map((m) => (
                <div key={m.label} className="rounded-xl bg-[#020024]/55 border border-[#00D4FF]/20 p-3">
                  <div className="text-[11px] text-[var(--travix-muted)]">{m.label}</div>
                  <div className="font-mono-num text-base font-bold mt-0.5">{m.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#020024]/60 border border-[#00D4FF]/20 p-4 space-y-1.5 text-xs">
            <div className="font-mono-num text-[#00D4FF]">Formula: {activeCalc.formula}</div>
            <div className="text-[var(--travix-muted)]">{result.explanation}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
