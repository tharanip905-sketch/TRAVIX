import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, Search, Trash2, ArrowUpRight } from 'lucide-react';
import { useTravix } from '../context/TravixContext';

export function FavouritesPage() {
  const { favourites, toggleFavourite } = useTravix();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? favourites.filter((f) => f.title.toLowerCase().includes(q) || f.type.toLowerCase().includes(q))
      : favourites;
  }, [favourites, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <Star className="h-5 w-5" />
            </span>
            Saved Favourites
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            Quick-launch pinned unit conversions, currency pairs, tools, finance &amp; math calculators.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/35 text-xs font-semibold text-[#00D4FF]">
          {favourites.length} Pinned
        </span>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter favourites..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm travix-input"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="travix-glass rounded-2xl p-6 text-sm text-[var(--travix-muted)]">
          No favourites saved yet. Use the Favourite button inside any module to pin shortcuts here.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((fav) => (
            <div key={fav.id} className="travix-glass rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#00D4FF]">{fav.type}</span>
                <h2 className="font-display font-semibold text-base mt-1">{fav.title}</h2>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={fav.route || '/'}
                  className="travix-btn-glow px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
                >
                  Launch <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFavourite(fav)}
                  className="p-2 rounded-xl border border-rose-400/30 text-rose-300 hover:bg-rose-500/15"
                  aria-label="Remove favourite"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
