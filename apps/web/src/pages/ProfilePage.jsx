import React, { useState, useMemo } from 'react';
import {
  User,
  Download,
  Upload,
  FileText,
  Share2,
  Plus,
  Trash2,
  Layers,
  Columns2,
  Cloud,
  Check,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { UNIT_CATEGORIES, getCategoryById, convertUnitValue } from '@travix/shared';
import { useTravix } from '../context/TravixContext';

export function ProfilePage() {
  const {
    settings,
    updateSettings,
    customUnits,
    addCustomUnit,
    removeCustomUnit,
    exportBackupJson,
    restoreBackupJson,
    history,
    favourites,
  } = useTravix();

  // Batch conversion state
  const [batchCatId, setBatchCatId] = useState('length');
  const batchCat = useMemo(() => getCategoryById(batchCatId), [batchCatId]);
  const [batchFrom, setBatchFrom] = useState(batchCat.units[0].id);
  const [batchTo, setBatchTo] = useState(batchCat.units[1].id);
  const [batchRaw, setBatchRaw] = useState('1\n5\n10\n25\n100');

  // Side-by-side comparison state
  const [compValA, setCompValA] = useState('100');
  const [compValB, setCompValB] = useState('250');

  // Custom unit creator
  const [cuCatId, setCuCatId] = useState('length');
  const [cuName, setCuName] = useState('');
  const [cuSymbol, setCuSymbol] = useState('');
  const [cuFactor, setCuFactor] = useState('');

  // Backup/Restore status
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  const batchUnits = useMemo(
    () => [...batchCat.units, ...customUnits.filter((u) => u.categoryId === batchCat.id)],
    [batchCat, customUnits]
  );

  const batchRows = useMemo(() => {
    return batchRaw
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((val) => ({
        input: val,
        res: convertUnitValue(val, batchFrom, batchTo, batchCat, customUnits),
      }));
  }, [batchRaw, batchFrom, batchTo, batchCat, customUnits]);

  const compResA = useMemo(
    () => convertUnitValue(compValA, batchFrom, batchTo, batchCat, customUnits),
    [compValA, batchFrom, batchTo, batchCat, customUnits]
  );
  const compResB = useMemo(
    () => convertUnitValue(compValB, batchFrom, batchTo, batchCat, customUnits),
    [compValB, batchFrom, batchTo, batchCat, customUnits]
  );

  const exportBatchCsv = () => {
    const lines = [['Input', 'From Unit', 'Output', 'To Unit', 'Formula']];
    batchRows.forEach((r) => {
      lines.push([r.input, r.res.fromUnit?.symbol || '', r.res.text, r.res.toUnit?.symbol || '', r.res.formula]);
    });
    const csv = lines.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travix-batch-${batchCat.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportBatchPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`TRAVIX Batch Conversion — ${batchCat.name}`, 14, 18);
    doc.setFontSize(10);
    let y = 30;
    batchRows.forEach((r, i) => {
      if (y > 275) {
        doc.addPage();
        y = 18;
      }
      doc.text(`${i + 1}. ${r.input} ${r.res.fromUnit?.symbol} = ${r.res.text} ${r.res.toUnit?.symbol}`, 14, y);
      y += 7;
    });
    doc.save(`travix-batch-${batchCat.id}.pdf`);
  };

  const handleShareBatch = async () => {
    const text = batchRows
      .map((r) => `${r.input} ${r.res.fromUnit?.symbol} = ${r.res.text} ${r.res.toUnit?.symbol}`)
      .join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: `TRAVIX ${batchCat.name}`, text });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travix-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded.');
  };

  const handleRestoreFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await restoreBackupJson(text);
      setStatusMsg('Backup restored successfully.');
    } catch (err) {
      setStatusMsg(err?.message || 'Invalid backup file.');
    }
  };

  const handleCreateCustomUnit = async (e) => {
    e.preventDefault();
    const factor = parseFloat(cuFactor);
    if (!cuName.trim() || !cuSymbol.trim() || Number.isNaN(factor) || factor <= 0) return;
    await addCustomUnit({
      categoryId: cuCatId,
      name: cuName.trim(),
      symbol: cuSymbol.trim(),
      factor,
      info: `Custom unit (1 ${cuSymbol.trim()} = ${factor} base units)`,
    });
    setCuName('');
    setCuSymbol('');
    setCuFactor('');
  };

  const handleCloudSyncPush = async () => {
    if (!settings.cloudSyncEnabled || !settings.cloudSyncEndpoint) {
      setStatusMsg('Enable optional cloud sync and enter a valid endpoint URL first.');
      return;
    }
    try {
      const res = await fetch(settings.cloudSyncEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: exportBackupJson(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatusMsg('Cloud sync snapshot uploaded.');
    } catch (err) {
      setStatusMsg(`Cloud sync failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <User className="h-5 w-5" />
            </span>
            Profile, Exports &amp; Power Tools
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            Batch conversions, side-by-side comparison, custom units, PDF/CSV exports &amp; backup/restore.
          </p>
        </div>
        <div className="text-xs font-mono-num text-[var(--travix-muted)]">
          History: <strong className="text-[#00D4FF]">{history.length}</strong> • Favourites:{' '}
          <strong className="text-[#00D4FF]">{favourites.length}</strong>
        </div>
      </div>

      {/* Batch Conversion & Side-by-Side Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 travix-glass rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#00D4FF]" /> Batch Conversion
            </h2>
            <div className="flex gap-2">
              <button type="button" onClick={exportBatchPdf} className="travix-btn-glow px-3 py-1.5 rounded-xl text-xs inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" /> PDF
              </button>
              <button type="button" onClick={exportBatchCsv} className="px-3 py-1.5 rounded-xl text-xs border border-[#00D4FF]/35 text-[#00D4FF] inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button type="button" onClick={handleShareBatch} className="px-3 py-1.5 rounded-xl text-xs border border-white/15 inline-flex items-center gap-1">
                {copiedShare ? <Check className="h-3.5 w-3.5 text-[#00D4FF]" /> : <Share2 className="h-3.5 w-3.5" />} Share
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={batchCatId}
              onChange={(e) => {
                const c = getCategoryById(e.target.value);
                setBatchCatId(c.id);
                setBatchFrom(c.units[0].id);
                setBatchTo(c.units[1]?.id || c.units[0].id);
              }}
              className="px-3 py-2 rounded-xl text-xs travix-input"
            >
              {UNIT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#071B36]">{c.name}</option>
              ))}
            </select>
            <select value={batchFrom} onChange={(e) => setBatchFrom(e.target.value)} className="px-3 py-2 rounded-xl text-xs travix-input">
              {batchUnits.map((u) => <option key={u.id} value={u.id} className="bg-[#071B36]">{u.name} ({u.symbol})</option>)}
            </select>
            <select value={batchTo} onChange={(e) => setBatchTo(e.target.value)} className="px-3 py-2 rounded-xl text-xs travix-input">
              {batchUnits.map((u) => <option key={u.id} value={u.id} className="bg-[#071B36]">{u.name} ({u.symbol})</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea
              rows={6}
              value={batchRaw}
              onChange={(e) => setBatchRaw(e.target.value)}
              placeholder="Enter one value per line or comma-separated..."
              className="w-full px-3 py-2.5 rounded-xl travix-input font-mono-num text-sm"
            />
            <div className="rounded-xl bg-[#020024]/60 border border-[#00D4FF]/20 p-3 max-h-44 overflow-y-auto space-y-1.5">
              {batchRows.map((r, i) => (
                <div key={i} className="flex justify-between font-mono-num text-xs">
                  <span className="text-[var(--travix-muted)]">
                    {r.input} {r.res.fromUnit?.symbol}
                  </span>
                  <span className="text-[#00D4FF] font-bold">
                    → {r.res.text} {r.res.toUnit?.symbol}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Side-by-Side Comparison */}
        <section className="lg:col-span-5 travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Columns2 className="h-4 w-4 text-[#00D4FF]" /> Side-by-Side Comparison
          </h2>
          <p className="text-xs text-[var(--travix-muted)]">
            Compare two quantities in {batchCat.name} ({compResA.fromUnit?.symbol} → {compResA.toUnit?.symbol}).
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="travix-card-gradient rounded-xl p-4 space-y-2">
              <div className="text-xs font-semibold text-[#00D4FF]">Option A</div>
              <input type="number" step="any" value={compValA} onChange={(e) => setCompValA(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" />
              <div className="font-mono-num text-lg font-bold text-[#00D4FF]">
                {compResA.text} {compResA.toUnit?.symbol}
              </div>
            </div>
            <div className="travix-card-gradient rounded-xl p-4 space-y-2">
              <div className="text-xs font-semibold text-[#00D4FF]">Option B</div>
              <input type="number" step="any" value={compValB} onChange={(e) => setCompValB(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" />
              <div className="font-mono-num text-lg font-bold text-[#00D4FF]">
                {compResB.text} {compResB.toUnit?.symbol}
              </div>
            </div>
          </div>
          {compResA.numericValue !== null && compResB.numericValue !== null && (
            <div className="rounded-xl bg-[#020024]/60 border border-[#00D4FF]/20 px-4 py-3 text-xs font-mono-num">
              Difference |B − A|: {Math.abs(compResB.numericValue - compResA.numericValue).toFixed(4)} {compResA.toUnit?.symbol}
            </div>
          )}
        </section>
      </div>

      {/* Custom Units & Backup/Restore + Cloud Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#00D4FF]" /> Custom Unit Creation
          </h2>
          <form onSubmit={handleCreateCustomUnit} className="grid grid-cols-2 gap-2">
            <select value={cuCatId} onChange={(e) => setCuCatId(e.target.value)} className="col-span-2 px-3 py-2 rounded-xl text-xs travix-input">
              {UNIT_CATEGORIES.filter((c) => !c.kind).map((c) => (
                <option key={c.id} value={c.id} className="bg-[#071B36]">
                  {c.name} (Base: {c.baseUnit})
                </option>
              ))}
            </select>
            <input type="text" value={cuName} onChange={(e) => setCuName(e.target.value)} placeholder="Unit Name (e.g. Cubit)" className="px-3 py-2 rounded-xl text-xs travix-input" />
            <input type="text" value={cuSymbol} onChange={(e) => setCuSymbol(e.target.value)} placeholder="Symbol (e.g. cbt)" className="px-3 py-2 rounded-xl text-xs travix-input" />
            <input type="number" step="any" value={cuFactor} onChange={(e) => setCuFactor(e.target.value)} placeholder="Base Units per 1 Custom Unit" className="col-span-2 px-3 py-2 rounded-xl text-xs travix-input font-mono-num" />
            <button type="submit" className="col-span-2 travix-btn-glow py-2 rounded-xl text-xs">
              Add Custom Unit
            </button>
          </form>

          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {customUnits.map((u) => (
              <div key={u.id} className="travix-card-gradient rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                <span>
                  <strong>{u.name}</strong> ({u.symbol}) in {u.categoryId} • ×{u.factor}
                </span>
                <button type="button" onClick={() => removeCustomUnit(u.id)} className="text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Cloud className="h-4 w-4 text-[#00D4FF]" /> Backup, Restore &amp; Cloud Sync
          </h2>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleDownloadBackup} className="travix-btn-glow px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5">
              <Download className="h-3.5 w-3.5" /> Download Backup (.json)
            </button>
            <label className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#00D4FF]/35 text-[#00D4FF] cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="h-3.5 w-3.5" /> Restore Backup
              <input type="file" accept=".json,application/json" onChange={handleRestoreFile} className="hidden" />
            </label>
          </div>

          <div className="pt-2 border-t border-[#00D4FF]/15 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={settings.cloudSyncEnabled}
                onChange={(e) => updateSettings({ cloudSyncEnabled: e.target.checked })}
                className="accent-[#00D4FF]"
              />
              Enable Optional Cloud Synchronization
            </label>
            {settings.cloudSyncEnabled && (
              <div className="flex gap-2">
                <input
                  type="url"
                  value={settings.cloudSyncEndpoint}
                  onChange={(e) => updateSettings({ cloudSyncEndpoint: e.target.value })}
                  placeholder="https://your-sync-endpoint.example/travix"
                  className="flex-1 px-3 py-2 rounded-xl text-xs travix-input"
                />
                <button type="button" onClick={handleCloudSyncPush} className="px-3 py-2 rounded-xl text-xs bg-[#00D4FF]/20 text-[#00D4FF] border border-[#00D4FF]/40">
                  Sync Now
                </button>
              </div>
            )}
          </div>

          {statusMsg && <p className="text-xs text-[#00D4FF]">{statusMsg}</p>}
        </section>
      </div>
    </div>
  );
}
