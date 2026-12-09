import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Coins,
  ArrowLeftRight,
  RefreshCw,
  Search,
  TrendingUp,
  BellPlus,
  Trash2,
  Plus,
  Star,
  Save,
  Clock,
  AlertTriangle,
  WifiOff,
  Sparkles,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  WORLD_CURRENCIES,
  findCurrency,
  fetchLiveRates,
  fetchHistoricalSeries,
  fetchPreciousMetalsSpot,
  convertCurrencyAmount,
  evaluateRateAlerts,
} from '@travix/shared';
import { useTravix } from '../context/TravixContext';
import { getSetting, setSetting } from '../services/storage';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

const TROY_OZ_TO_GRAMS = 31.1034768;

export function CurrencyConverter() {
  const {
    settings,
    customCurrencies,
    addCustomCurrency,
    removeCustomCurrency,
    rateAlerts,
    addRateAlert,
    removeRateAlert,
    favourites,
    toggleFavourite,
    addHistory,
    pushNotification,
  } = useTravix();

  const [amount, setAmount] = useState('1000');
  const [fromCode, setFromCode] = useState('USD');
  const [toCode, setToCode] = useState(settings.defaultCurrency || 'INR');
  const [currencySearch, setCurrencySearch] = useState('');

  const [rateBundle, setRateBundle] = useState(null);
  const [loadingRates, setLoadingRates] = useState(false);
  const [rateError, setRateError] = useState('');
  const [isCachedFallback, setIsCachedFallback] = useState(false);

  const [metals, setMetals] = useState(null);
  const [metalsError, setMetalsError] = useState('');

  const [chartDays, setChartDays] = useState(30);
  const [chartState, setChartState] = useState({ loading: false, data: null, reason: '' });

  // Target alert form
  const [alertTarget, setAlertTarget] = useState('');
  const [alertCond, setAlertCond] = useState('above');

  // Custom currency form
  const [customCode, setCustomCode] = useState('');
  const [customName, setCustomName] = useState('');
  const [customSymbol, setCustomSymbol] = useState('');
  const [customRateUsd, setCustomRateUsd] = useState('');

  const allCurrencies = useMemo(() => [...WORLD_CURRENCIES, ...customCurrencies], [customCurrencies]);

  const filteredCurrencies = useMemo(() => {
    const q = currencySearch.trim().toLowerCase();
    if (!q) return allCurrencies;
    return allCurrencies.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        (c.symbol && c.symbol.toLowerCase().includes(q))
    );
  }, [allCurrencies, currencySearch]);

  const loadRates = useCallback(async () => {
    setLoadingRates(true);
    setRateError('');
    try {
      const apiUrl = import.meta.env.VITE_CURRENCY_API_URL || 'https://open.er-api.com/v6/latest';
      const live = await fetchLiveRates('USD', apiUrl);
      setRateBundle(live);
      setIsCachedFallback(false);
      await setSetting('cached_fx_rates', live);

      const hits = evaluateRateAlerts(rateAlerts, live, customCurrencies);
      hits.forEach((h) => {
        pushNotification(
          `Rate Alert Hit: ${h.from}/${h.to}`,
          `Current rate ${h.currentRate.toFixed(4)} reached your target (${h.condition} ${h.targetRate}).`
        );
      });
    } catch (err) {
      const cached = await getSetting('cached_fx_rates', null);
      if (cached) {
        setRateBundle(cached);
        setIsCachedFallback(true);
        setRateError('Offline or API unreachable. Showing last cached rates with timestamp.');
      } else {
        setRateError(err?.message || 'Unable to fetch live rates and no cached rates exist yet.');
      }
    } finally {
      setLoadingRates(false);
    }

    // Also fetch precious metals spot (Gold XAU & Silver XAG)
    try {
      setMetalsError('');
      const spot = await fetchPreciousMetalsSpot();
      setMetals(spot);
      await setSetting('cached_metals', spot);
    } catch {
      const cachedMetals = await getSetting('cached_metals', null);
      if (cachedMetals) {
        setMetals(cachedMetals);
        setMetalsError('Showing cached Gold/Silver spot prices.');
      } else {
        setMetalsError('Live Gold/Silver spot feed unavailable offline.');
      }
    }
  }, [rateAlerts, customCurrencies, pushNotification]);

  useEffect(() => {
    loadRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    async function loadChart() {
      setChartState({ loading: true, data: null, reason: '' });
      try {
        const frankfurterUrl = import.meta.env.VITE_FRANKFURTER_API_URL || 'https://api.frankfurter.dev/v1';
        const series = await fetchHistoricalSeries(fromCode, toCode, chartDays, frankfurterUrl);
        if (!active) return;
        if (!series.available) {
          setChartState({ loading: false, data: null, reason: series.reason });
        } else {
          setChartState({ loading: false, data: series, reason: '' });
        }
      } catch {
        if (!active) return;
        setChartState({
          loading: false,
          data: null,
          reason: 'Historical chart data could not be loaded while offline.',
        });
      }
    }
    loadChart();
    return () => {
      active = false;
    };
  }, [fromCode, toCode, chartDays]);

  const conversion = useMemo(
    () => convertCurrencyAmount(amount, fromCode, toCode, rateBundle, customCurrencies),
    [amount, fromCode, toCode, rateBundle, customCurrencies]
  );

  const fromCurrency = useMemo(() => findCurrency(fromCode, customCurrencies), [fromCode, customCurrencies]);
  const toCurrency = useMemo(() => findCurrency(toCode, customCurrencies), [toCode, customCurrencies]);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const favId = `fav-cur-${fromCode}-${toCode}`;
  const isFav = favourites.some((f) => f.id === favId);

  const handleToggleFav = async () => {
    await toggleFavourite({
      id: favId,
      type: 'currency',
      title: `Currency: ${fromCode} → ${toCode}`,
      from: fromCode,
      to: toCode,
      route: '/currency',
    });
  };

  const handleSaveHistory = async () => {
    if (!conversion) return;
    await addHistory({
      type: 'currency',
      category: 'Currency Exchange',
      summary: `${amount} ${fromCode} → ${conversion.value.toFixed(2)} ${toCode}`,
      result: `1 ${fromCode} = ${conversion.rate.toFixed(6)} ${toCode}`,
    });
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    const num = parseFloat(alertTarget);
    if (Number.isNaN(num) || num <= 0) return;
    await addRateAlert({ from: fromCode, to: toCode, condition: alertCond, targetRate: num });
    setAlertTarget('');
  };

  const handleAddCustomCurrency = async (e) => {
    e.preventDefault();
    const code = customCode.trim().toUpperCase();
    const rate = parseFloat(customRateUsd);
    if (!code || code.length < 2 || Number.isNaN(rate) || rate <= 0) return;
    await addCustomCurrency({
      code,
      name: customName.trim() || code,
      symbol: customSymbol.trim() || code,
      flag: '🪙',
      ratePerUsd: rate,
    });
    setCustomCode('');
    setCustomName('');
    setCustomSymbol('');
    setCustomRateUsd('');
  };

  const chartDataset = useMemo(() => {
    if (!chartState.data) return null;
    return {
      labels: chartState.data.labels,
      datasets: [
        {
          label: `${fromCode} to ${toCode}`,
          data: chartState.data.values,
          borderColor: '#00D4FF',
          backgroundColor: 'rgba(0, 212, 255, 0.16)',
          borderWidth: 2.2,
          pointRadius: chartDays <= 30 ? 2 : 0,
          tension: 0.25,
          fill: true,
        },
      ],
    };
  }, [chartState.data, fromCode, toCode, chartDays]);

  const usdToTargetRate = useMemo(() => {
    if (!rateBundle) return null;
    const conv = convertCurrencyAmount(1, 'USD', toCode, rateBundle, customCurrencies);
    return conv?.rate ?? null;
  }, [rateBundle, toCode, customCurrencies]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <Coins className="h-5 w-5" />
            </span>
            Currency Converter
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            {allCurrencies.length} world &amp; custom currencies, INR quick default, Gold/Silver spot &amp; historical charts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRates}
          disabled={loadingRates}
          className="travix-btn-glow px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loadingRates ? 'animate-spin' : ''}`} />
          {loadingRates ? 'Refreshing Rates...' : 'Refresh Live Rates'}
        </button>
      </div>

      {/* Status / Timestamp Banner */}
      <div className="travix-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {isCachedFallback ? (
            <WifiOff className="h-4 w-4 text-amber-400" />
          ) : (
            <Clock className="h-4 w-4 text-[#00D4FF]" />
          )}
          <span>
            {rateBundle
              ? `Rates updated: ${new Date(rateBundle.updatedAt).toLocaleString()} (${isCachedFallback ? 'Cached Offline' : 'Live API'})`
              : 'Waiting for exchange rate feed...'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            ['USD', 'INR'],
            ['EUR', 'INR'],
            ['GBP', 'INR'],
            ['AED', 'INR'],
          ].map(([f, t]) => (
            <button
              key={`${f}-${t}`}
              type="button"
              onClick={() => {
                setFromCode(f);
                setToCode(t);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#00D4FF]/15 text-[#00D4FF] hover:bg-[#00D4FF]/25 font-semibold transition"
            >
              {f} → {t}
            </button>
          ))}
        </div>
      </div>

      {rateError && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-950/30 px-4 py-3 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{rateError}</span>
        </div>
      )}

      {/* Main Converter + Search */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 travix-glass rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg">Instant Exchange</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleFav}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
                  isFav
                    ? 'bg-[#00D4FF]/20 border-[#00D4FF] text-[#00D4FF]'
                    : 'border-white/15 text-[var(--travix-muted)]'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-[#00D4FF]' : ''}`} />
                {isFav ? 'Pinned' : 'Pin'}
              </button>
              <button
                type="button"
                onClick={handleSaveHistory}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF] inline-flex items-center gap-1.5"
              >
                <Save className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#00D4FF]" />
            <input
              type="text"
              value={currencySearch}
              onChange={(e) => setCurrencySearch(e.target.value)}
              placeholder="Filter 145 currencies by code, name, or symbol (e.g. INR, Rupee, EUR)..."
              aria-label="Search currencies"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm travix-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-end">
            <div className="sm:col-span-5 space-y-2">
              <label className="text-xs font-semibold text-[var(--travix-muted)]" htmlFor="fx-amount">
                Amount ({fromCurrency.flag} {fromCurrency.symbol})
              </label>
              <input
                id="fx-amount"
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl font-mono-num text-lg travix-input"
              />
              <select
                aria-label="From currency"
                value={fromCode}
                onChange={(e) => setFromCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm travix-input"
              >
                {filteredCurrencies.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#071B36] text-white">
                    {c.flag} {c.code} — {c.name} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1 flex justify-center py-1">
              <button
                type="button"
                onClick={handleSwap}
                className="travix-btn-glow p-3 rounded-xl"
                aria-label="Swap currencies"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div className="sm:col-span-5 space-y-2">
              <label className="text-xs font-semibold text-[var(--travix-muted)]">
                Converted ({toCurrency.flag} {toCurrency.symbol})
              </label>
              <div className="w-full px-4 py-3 rounded-xl font-mono-num text-lg font-bold text-[#00D4FF] bg-[#020024]/70 border border-[#00D4FF]/45 min-h-[52px] flex items-center">
                {conversion ? `${toCurrency.symbol} ${conversion.value.toLocaleString(undefined, { maximumFractionDigits: 4 })}` : '—'}
              </div>
              <select
                aria-label="To currency"
                value={toCode}
                onChange={(e) => setToCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm travix-input"
              >
                {filteredCurrencies.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#071B36] text-white">
                    {c.flag} {c.code} — {c.name} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {conversion && (
            <div className="rounded-xl bg-[#020024]/60 border border-[#00D4FF]/20 px-4 py-3 text-xs sm:text-sm font-mono-num flex flex-wrap justify-between gap-2">
              <span>
                1 {fromCode} = {conversion.rate.toFixed(6)} {toCode}
              </span>
              <span className="text-[var(--travix-muted)]">
                1 {toCode} = {(1 / conversion.rate).toFixed(6)} {fromCode}
              </span>
            </div>
          )}
        </section>

        {/* Gold & Silver Spot Prices */}
        <section className="lg:col-span-5 travix-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#00D4FF]" /> Gold &amp; Silver Spot
            </h2>
            <span className="text-[11px] text-[var(--travix-muted)]">In {toCode}</span>
          </div>

          {metals ? (
            <div className="space-y-3">
              {[metals.gold, metals.silver].map((m) => {
                const perOzTarget = usdToTargetRate ? m.priceUsdPerOz * usdToTargetRate : null;
                const per10gTarget = perOzTarget ? (perOzTarget / TROY_OZ_TO_GRAMS) * 10 : null;
                return (
                  <div key={m.symbol} className="travix-card-gradient rounded-xl p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-semibold text-base">
                        {m.name} ({m.symbol})
                      </span>
                      <span className="font-mono-num text-sm font-bold text-[#00D4FF]">
                        ${m.priceUsdPerOz.toLocaleString(undefined, { maximumFractionDigits: 2 })} / oz
                      </span>
                    </div>
                    {perOzTarget !== null && (
                      <div className="text-xs text-[var(--travix-muted)] flex justify-between font-mono-num">
                        <span>
                          1 oz: {toCurrency.symbol} {perOzTarget.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </span>
                        <span>
                          10g: {toCurrency.symbol} {per10gTarget.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
              <p className="text-[11px] text-[var(--travix-muted)]">
                Spot updated: {new Date(metals.fetchedAt).toLocaleString()}
              </p>
            </div>
          ) : (
            <div className="travix-card-gradient rounded-xl p-4 text-xs text-[var(--travix-muted)]">
              {metalsError || 'Loading precious metal spot prices...'}
            </div>
          )}

          {metalsError && metals && <p className="text-[11px] text-amber-300">{metalsError}</p>}
        </section>
      </div>

      {/* Historical Chart */}
      <section className="travix-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#00D4FF]" />
              Exchange Rate History ({fromCode} → {toCode})
            </h2>
            <p className="text-xs text-[var(--travix-muted)]">
              Real ECB historical reference rates via Frankfurter API
            </p>
          </div>
          <div className="flex gap-2">
            {[
              { days: 7, label: '7D' },
              { days: 30, label: '30D' },
              { days: 365, label: '1Y' },
            ].map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => setChartDays(opt.days)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  chartDays === opt.days
                    ? 'travix-btn-glow'
                    : 'border border-white/15 text-[var(--travix-muted)] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          {chartState.loading ? (
            <div className="h-full flex items-center justify-center text-sm text-[var(--travix-muted)]">
              Loading {chartDays}-day exchange rate history...
            </div>
          ) : chartDataset ? (
            <Line
              data={chartDataset}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#94B8D0', maxTicksLimit: 8 }, grid: { color: 'rgba(0,212,255,0.08)' } },
                  y: { ticks: { color: '#94B8D0' }, grid: { color: 'rgba(0,212,255,0.08)' } },
                },
              }}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-[var(--travix-muted)] text-center px-4">
              {chartState.reason}
            </div>
          )}
        </div>
      </section>

      {/* Target Alerts & Custom Currencies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <BellPlus className="h-4 w-4 text-[#00D4FF]" /> Target Exchange-Rate Alerts
          </h2>
          <form onSubmit={handleCreateAlert} className="flex flex-wrap gap-2">
            <select
              value={alertCond}
              onChange={(e) => setAlertCond(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs travix-input"
              aria-label="Alert condition"
            >
              <option value="above" className="bg-[#071B36]">≥ At or Above</option>
              <option value="below" className="bg-[#071B36]">≤ At or Below</option>
            </select>
            <input
              type="number"
              step="any"
              value={alertTarget}
              onChange={(e) => setAlertTarget(e.target.value)}
              placeholder={`Target ${fromCode}→${toCode} rate`}
              className="flex-1 min-w-[140px] px-3 py-2 rounded-xl text-xs travix-input font-mono-num"
            />
            <button type="submit" className="travix-btn-glow px-4 py-2 rounded-xl text-xs">
              Add Alert
            </button>
          </form>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {rateAlerts.length === 0 ? (
              <p className="text-xs text-[var(--travix-muted)]">No target rate alerts configured yet.</p>
            ) : (
              rateAlerts.map((a) => (
                <div key={a.id} className="travix-card-gradient rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span>
                    <strong>
                      {a.from} → {a.to}
                    </strong>{' '}
                    {a.condition === 'below' ? '≤' : '≥'} <span className="font-mono-num text-[#00D4FF]">{a.targetRate}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRateAlert(a.id)}
                    className="text-rose-400 hover:text-rose-300"
                    aria-label="Delete alert"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="travix-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#00D4FF]" /> Custom Currencies
          </h2>
          <form onSubmit={handleAddCustomCurrency} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input
              type="text"
              maxLength={6}
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder="Code (e.g. TRV)"
              className="px-3 py-2 rounded-xl text-xs travix-input uppercase"
            />
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Name"
              className="px-3 py-2 rounded-xl text-xs travix-input"
            />
            <input
              type="text"
              maxLength={4}
              value={customSymbol}
              onChange={(e) => setCustomSymbol(e.target.value)}
              placeholder="Symbol"
              className="px-3 py-2 rounded-xl text-xs travix-input"
            />
            <input
              type="number"
              step="any"
              value={customRateUsd}
              onChange={(e) => setCustomRateUsd(e.target.value)}
              placeholder="Units per 1 USD"
              className="px-3 py-2 rounded-xl text-xs travix-input font-mono-num"
            />
            <button type="submit" className="col-span-2 sm:col-span-4 travix-btn-glow py-2 rounded-xl text-xs">
              Add Custom Currency
            </button>
          </form>

          <div className="space-y-2 max-h-40 overflow-y-auto">
            {customCurrencies.map((c) => (
              <div key={c.id} className="travix-card-gradient rounded-xl px-3.5 py-2 flex items-center justify-between text-xs">
                <span>
                  {c.flag} <strong>{c.code}</strong> ({c.symbol}) — {c.name} • 1 USD = {c.ratePerUsd} {c.code}
                </span>
                <button
                  type="button"
                  onClick={() => removeCustomCurrency(c.id)}
                  className="text-rose-400 hover:text-rose-300"
                  aria-label="Remove custom currency"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
