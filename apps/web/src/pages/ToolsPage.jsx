import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench, Search, Star } from 'lucide-react';
import { HANDY_TOOLS_CATALOG, TOOL_GROUPS } from '@travix/shared';
import { useTravix } from '../context/TravixContext';
import { ElectricalToolRenderer } from '../components/tools/ElectricalTools';
import { InstrumentToolRenderer } from '../components/tools/InstrumentTools';
import { ScienceToolRenderer } from '../components/tools/ScienceTools';
import { ComputingToolRenderer } from '../components/tools/ComputingTools';

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favourites, toggleFavourite, recordRecentTool } = useTravix();

  const [selectedId, setSelectedId] = useState(searchParams.get('tool') || HANDY_TOOLS_CATALOG[0].id);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');

  const activeTool = useMemo(
    () => HANDY_TOOLS_CATALOG.find((t) => t.id === selectedId) || HANDY_TOOLS_CATALOG[0],
    [selectedId]
  );

  useEffect(() => {
    const p = searchParams.get('tool');
    if (p && p !== selectedId) setSelectedId(p);
  }, [searchParams, selectedId]);

  useEffect(() => {
    recordRecentTool({ id: `tool-${activeTool.id}`, name: activeTool.name, route: `/tools?tool=${activeTool.id}` });
  }, [activeTool, recordRecentTool]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HANDY_TOOLS_CATALOG.filter((t) => {
      const grpOk = group === 'All' || t.group === group;
      const qOk = !q || t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      return grpOk && qOk;
    });
  }, [query, group]);

  const favId = `fav-tool-${activeTool.id}`;
  const isFav = favourites.some((f) => f.id === favId);

  const renderToolBody = () => {
    if (activeTool.group === 'Electrical & Electronics') return <ElectricalToolRenderer toolId={activeTool.id} />;
    if (activeTool.group === 'Sensors & Instruments') return <InstrumentToolRenderer toolId={activeTool.id} />;
    if (activeTool.group === 'Science & Engineering') return <ScienceToolRenderer toolId={activeTool.id} />;
    return <ComputingToolRenderer toolId={activeTool.id} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <Wrench className="h-5 w-5" />
            </span>
            48 Handy Tools
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            Electrical, scientific, engineering, field instruments, security &amp; computing utilities.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-[#00D4FF]/15 border border-[#00D4FF]/35 text-xs font-semibold text-[#00D4FF]">
          {HANDY_TOOLS_CATALOG.length} Interactive Tools
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 travix-glass rounded-2xl p-4 flex flex-col gap-3 max-h-[680px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 48 tools..."
              aria-label="Search handy tools"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {['All', ...TOOL_GROUPS].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap ${
                  group === g ? 'bg-[#00D4FF] text-[#020024] font-bold' : 'bg-white/5 text-[var(--travix-muted)]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredTools.map((tool, i) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setSelectedId(tool.id);
                  setSearchParams({ tool: tool.id });
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition ${
                  tool.id === activeTool.id
                    ? 'bg-[#00D4FF]/20 border border-[#00D4FF]/55 text-white'
                    : 'hover:bg-white/5 border border-transparent text-[var(--travix-muted)]'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--travix-text)] truncate">{tool.name}</div>
                <div className="text-[11px] opacity-75 truncate">{tool.description}</div>
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 travix-glass rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#00D4FF]/15 pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#00D4FF]">
                {activeTool.group}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{activeTool.name}</h2>
              <p className="text-xs text-[var(--travix-muted)] mt-0.5">{activeTool.description}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                toggleFavourite({
                  id: favId,
                  type: 'tool',
                  title: activeTool.name,
                  route: `/tools?tool=${activeTool.id}`,
                })
              }
              className={`px-3 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 ${
                isFav
                  ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF]'
                  : 'border-white/15 text-[var(--travix-muted)]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-[#00D4FF]' : ''}`} />
              {isFav ? 'Favourited' : 'Favourite'}
            </button>
          </div>

          {renderToolBody()}
        </section>
      </div>
    </div>
  );
}
