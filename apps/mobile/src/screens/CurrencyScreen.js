import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { RefreshCw, ArrowLeftRight } from 'lucide-react-native';
import {
  WORLD_CURRENCIES,
  fetchLiveRates,
  fetchPreciousMetalsSpot,
  convertCurrencyAmount,
} from '@travix/shared';
import { useMobile } from '../context/MobileContext';
import { loadKv, saveKv } from '../services/sqlite';

export function CurrencyScreen() {
  const { theme, settings, addHistory } = useMobile();
  const [amount, setAmount] = useState('1000');
  const [fromCode, setFromCode] = useState('USD');
  const [toCode, setToCode] = useState(settings.defaultCurrency || 'INR');
  const [search, setSearch] = useState('');
  const [rateBundle, setRateBundle] = useState(null);
  const [metals, setMetals] = useState(null);
  const [status, setStatus] = useState('Loading live FX rates...');

  const refresh = async () => {
    setStatus('Fetching live rates...');
    try {
      const live = await fetchLiveRates('USD');
      setRateBundle(live);
      await saveKv('cached_fx_rates', live);
      setStatus(`Live updated: ${new Date(live.updatedAt).toLocaleString()}`);
    } catch {
      const cached = await loadKv('cached_fx_rates', null);
      if (cached) {
        setRateBundle(cached);
        setStatus(`Offline cached rates (${new Date(cached.updatedAt).toLocaleString()})`);
      } else {
        setStatus('Offline and no cached rates available.');
      }
    }

    try {
      const m = await fetchPreciousMetalsSpot();
      setMetals(m);
      await saveKv('cached_metals', m);
    } catch {
      const cachedM = await loadKv('cached_metals', null);
      if (cachedM) setMetals(cachedM);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? WORLD_CURRENCIES.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
      : WORLD_CURRENCIES;
  }, [search]);

  const converted = useMemo(
    () => convertCurrencyAmount(amount, fromCode, toCode, rateBundle),
    [amount, fromCode, toCode, rateBundle]
  );

  return (
    <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-xl font-bold text-white">Currency (145)</Text>
        <TouchableOpacity
          onPress={refresh}
          className="px-3 py-2 rounded-xl flex-row items-center gap-1.5"
          style={{ backgroundColor: theme.primary }}
        >
          <RefreshCw size={14} color="#020024" />
          <Text className="text-xs font-bold text-[#020024]">Refresh</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-xs text-[#94B8D0] mb-3">{status}</Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search 145 currencies..."
        placeholderTextColor="#94B8D0"
        className="px-3.5 py-2.5 rounded-xl text-white border border-[#00D4FF]/30 bg-[#071B36] mb-3"
      />

      <View className="rounded-2xl p-4 border mb-4" style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.3)' }}>
        <TextInput
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          className="px-4 py-3 rounded-xl text-lg text-white font-mono border border-[#00D4FF]/30 bg-[#020024]/70 mb-3"
        />

        <Text className="text-xs text-[#94B8D0] mb-1">From: {fromCode}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {filtered.slice(0, 35).map((c) => (
            <TouchableOpacity
              key={`f-${c.code}`}
              onPress={() => setFromCode(c.code)}
              className="px-3 py-1.5 rounded-lg mr-2 border"
              style={{
                backgroundColor: fromCode === c.code ? theme.primary : '#020024',
                borderColor: 'rgba(0,212,255,0.3)',
              }}
            >
              <Text className={`text-xs font-bold ${fromCode === c.code ? 'text-[#020024]' : 'text-white'}`}>
                {c.flag} {c.code}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          onPress={() => {
            setFromCode(toCode);
            setToCode(fromCode);
          }}
          className="self-center px-4 py-2 rounded-xl mb-3 flex-row items-center gap-2"
          style={{ backgroundColor: theme.primary }}
        >
          <ArrowLeftRight size={16} color="#020024" />
          <Text className="text-xs font-bold text-[#020024]">Swap</Text>
        </TouchableOpacity>

        <Text className="text-xs text-[#94B8D0] mb-1">To: {toCode}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {filtered.slice(0, 35).map((c) => (
            <TouchableOpacity
              key={`t-${c.code}`}
              onPress={() => setToCode(c.code)}
              className="px-3 py-1.5 rounded-lg mr-2 border"
              style={{
                backgroundColor: toCode === c.code ? theme.primary : '#020024',
                borderColor: 'rgba(0,212,255,0.3)',
              }}
            >
              <Text className={`text-xs font-bold ${toCode === c.code ? 'text-[#020024]' : 'text-white'}`}>
                {c.flag} {c.code}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View className="rounded-xl p-4 bg-[#020024]/80 border border-[#00D4FF]/40 mb-3">
          <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
            {converted ? `${converted.value.toFixed(2)} ${toCode}` : '—'}
          </Text>
          {converted && (
            <Text className="text-xs text-[#94B8D0] mt-1">
              1 {fromCode} = {converted.rate.toFixed(6)} {toCode}
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={() =>
            converted &&
            addHistory({
              type: 'currency',
              category: 'Currency',
              summary: `${amount} ${fromCode} → ${converted.value.toFixed(2)} ${toCode}`,
              result: `Rate ${converted.rate.toFixed(6)}`,
            })
          }
          className="py-2.5 rounded-xl items-center"
          style={{ backgroundColor: theme.primary }}
        >
          <Text className="text-xs font-bold text-[#020024]">Save to History</Text>
        </TouchableOpacity>
      </View>

      {metals && (
        <View className="rounded-2xl p-4 border" style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.25)' }}>
          <Text className="text-sm font-bold text-white mb-2">Precious Metals Spot (USD/oz)</Text>
          <Text className="text-xs text-[#00D4FF]">Gold (XAU): ${metals.gold.priceUsdPerOz.toFixed(2)}</Text>
          <Text className="text-xs text-[#00D4FF] mt-1">Silver (XAG): ${metals.silver.priceUsdPerOz.toFixed(2)}</Text>
        </View>
      )}
    </ScrollView>
  );
}
