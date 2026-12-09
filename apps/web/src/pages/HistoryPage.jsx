import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { History, Search, Trash2, Download, FileText, Clock, MapPin } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useTravix } from '../context/TravixContext';

export function HistoryPage() {
  const { history, removeHistoryItem, clearAllHistory, recentTools, places } = useTravix();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const types = useMemo(() => ['All', ...Array.from(new Set(history.map((h) => h.type).filter(Boolean)))], [history]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((h) => {
      const typeOk = typeFilter === 'All' || h.type === typeFilter;
      const textOk =
        !q ||
        (h.summary || '').toLowerCase().includes(q) ||
        (h.category || '').toLowerCase().includes(q) ||
        (h.result || '').toLowerCase().includes(q);
      return typeOk && textOk;
    });
  }, [history, query, typeFilter]);

  const exportCsv = () => {
    const rows = [['Timestamp', 'Type', 'Category', 'Summary', 'Result']];
    filtered.forEach((h) => {
      rows.push([
        new Date(h.timestamp).toISOString(),
        h.type || '',
        h.category || '',
        h.summary || '',
        h.result || '',
      ]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travix-history-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('TRAVIX — Conversion & Calculation History', 14, 18);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()} | Records: ${filtered.length}`, 14, 25);
    let y = 34;
    filtered.slice(0, 60).forEach((item, idx) => {
      if (y > 275) {
        doc.addPage();
        y = 18;
      }
      const line = `${idx + 1}. [${item.category || item.type}] ${item.summary || ''} => ${item.result || ''}`;
      const wrapped = doc.splitTextToSize(line, 180);
      doc.text(wrapped, 14, y);
      y += wrapped.length * 5 + 2;
    });
    doc.save(`travix-history-${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <History className="h-5 w-5" />
            </span>
            History &amp; Recent Activity
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            Unlimited searchable history across units, currency, calculator, finance, math &amp; navigation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportPdf}
            disabled={filtered.length === 0}
            className="travix-btn-glow px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5" /> Export PDF
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF] inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={clearAllHistory}
            disabled={history.length === 0}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-400/35 text-rose-300 hover:bg-rose-500/15 inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear All
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="travix-glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search history..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap ${
                typeFilter === t ? 'travix-btn-glow' : 'border border-white/15 text-[var(--travix-muted)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      <section className="travix-glass rounded-2xl p-5 space-y-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-[var(--travix-muted)]">No matching history entries found.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="travix-card-gradient rounded-xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#00D4FF]/15 text-[#00D4FF]">
                      {item.category || item.type}
                    </span>
                    <span className="text-[11px] text-[var(--travix-muted)]">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm font-semibold mt-1">{item.summary}</div>
                  {item.result && (
                    <div className="font-mono-num text-xs text-[var(--travix-muted)] mt-0.5">{item.result}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeHistoryItem(item.id)}
                  className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15"
                  aria-label="Delete entry"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Used Tools & Recent Destinations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="travix-glass rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#00D4FF]" /> Recently Used Tools
          </h2>
          {recentTools.length === 0 ? (
            <p className="text-xs text-[var(--travix-muted)]">Open any unit category or utility tool to populate this list.</p>
          ) : (
            <div className="space-y-2">
              {recentTools.map((t) => (
                <Link
                  key={t.id}
                  to={t.route}
                  className="travix-card-gradient rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs hover:border-[#00D4FF]"
                >
                  <span className="font-semibold">{t.name}</span>
                  <span className="text-[#00D4FF]">Open →</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="travix-glass rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-base flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#00D4FF]" /> Recent Destinations
          </h2>
          {places.length === 0 ? (
            <p className="text-xs text-[var(--travix-muted)]">Searched or pinned GPS places appear here.</p>
          ) : (
            <div className="space-y-2">
              {places.slice(0, 8).map((p) => (
                <Link
                  key={p.id}
                  to="/navigation"
                  className="travix-card-gradient rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs hover:border-[#00D4FF]"
                >
                  <span className="font-semibold truncate">{p.name}</span>
                  <span className="font-mono-num text-[var(--travix-muted)]">
                    {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
