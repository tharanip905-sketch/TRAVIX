import { WORLD_CURRENCIES } from './currencies.js';

export { WORLD_CURRENCIES };

export function findCurrency(code, customCurrencies = []) {
  const all = [...WORLD_CURRENCIES, ...customCurrencies];
  return all.find((c) => c.code === code) || { code, name: code, symbol: code, flag: '💱' };
}

export async function fetchLiveRates(base = 'USD', apiBaseUrl = 'https://open.er-api.com/v6/latest') {
  const url = `${apiBaseUrl.replace(/\/$/, '')}/${encodeURIComponent(base)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Exchange rate API returned HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data.result === 'error' || !data.rates) {
    throw new Error(data['error-type'] || 'Invalid exchange rate API response');
  }
  return {
    base: data.base_code || base,
    rates: data.rates,
    updatedAt: data.time_last_update_utc || new Date().toISOString(),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchHistoricalSeries(
  from,
  to,
  days = 30,
  frankfurterBaseUrl = 'https://api.frankfurter.dev/v1'
) {
  if (from === to) {
    return { available: false, reason: 'Select two different currencies to view rate history.' };
  }
  const end = new Date();
  const start = new Date(end.getTime() - days * 86400000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  const url = `${frankfurterBaseUrl.replace(/\/$/, '')}/${fmt(start)}..${fmt(end)}?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`;
  const res = await fetch(url);
  if (!res.ok) {
    return {
      available: false,
      reason: `Historical ECB chart data is unavailable for ${from} → ${to} (HTTP ${res.status}).`,
    };
  }
  const data = await res.json();
  const entries = Object.entries(data.rates || {}).sort((a, b) => a[0].localeCompare(b[0]));
  if (entries.length === 0) {
    return {
      available: false,
      reason: `No historical points returned for ${from} → ${to}.`,
    };
  }
  return {
    available: true,
    labels: entries.map(([date]) => date),
    values: entries.map(([, rateObj]) => rateObj[to]),
    provider: 'Frankfurter (ECB Reference Rates)',
  };
}

export async function fetchPreciousMetalsSpot() {
  const fetchMetal = async (symbol) => {
    const res = await fetch(`https://api.gold-api.com/price/${symbol}`);
    if (!res.ok) throw new Error(`${symbol} spot HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data.price !== 'number') throw new Error(`Invalid ${symbol} spot payload`);
    return {
      symbol,
      name: data.name || (symbol === 'XAU' ? 'Gold' : 'Silver'),
      priceUsdPerOz: data.price,
      updatedAt: data.updatedAt || new Date().toISOString(),
    };
  };

  const [gold, silver] = await Promise.all([fetchMetal('XAU'), fetchMetal('XAG')]);
  return {
    gold,
    silver,
    fetchedAt: new Date().toISOString(),
  };
}

export function convertCurrencyAmount(amount, fromCode, toCode, rateBundle, customCurrencies = []) {
  const num = typeof amount === 'number' ? amount : parseFloat(String(amount));
  if (Number.isNaN(num) || !Number.isFinite(num)) return null;
  if (fromCode === toCode) return { value: num, rate: 1 };

  const rates = rateBundle?.rates || {};
  const base = rateBundle?.base || 'USD';

  const getRateFromBase = (code) => {
    if (code === base) return 1;
    if (typeof rates[code] === 'number' && rates[code] > 0) return rates[code];
    const custom = customCurrencies.find((c) => c.code === code);
    if (custom && typeof custom.ratePerUsd === 'number' && custom.ratePerUsd > 0) {
      const usdPerBase = base === 'USD' ? 1 : rates.USD;
      if (typeof usdPerBase === 'number' && usdPerBase > 0) {
        return custom.ratePerUsd * usdPerBase;
      }
    }
    return null;
  };

  const rFrom = getRateFromBase(fromCode);
  const rTo = getRateFromBase(toCode);
  if (!rFrom || !rTo) return null;

  const rate = rTo / rFrom;
  return {
    value: num * rate,
    rate,
  };
}

export function evaluateRateAlerts(alerts, rateBundle, customCurrencies = []) {
  if (!rateBundle || !Array.isArray(alerts)) return [];
  const triggered = [];
  for (const alert of alerts) {
    if (!alert.active) continue;
    const conv = convertCurrencyAmount(1, alert.from, alert.to, rateBundle, customCurrencies);
    if (!conv) continue;
    const hit =
      alert.condition === 'below' ? conv.rate <= Number(alert.targetRate) : conv.rate >= Number(alert.targetRate);
    if (hit) {
      triggered.push({ ...alert, currentRate: conv.rate });
    }
  }
  return triggered;
}
