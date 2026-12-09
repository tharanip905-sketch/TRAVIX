import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import {
  HANDY_TOOLS_CATALOG,
  FINANCE_CALCULATORS,
  MATH_CALCULATORS,
  TRAVIX_THEMES,
  generateSecurePassword,
  textToMorse,
  parseChemicalMolarMass,
} from '@travix/shared';
import { useMobile } from '../context/MobileContext';

export function MoreModulesScreen({ mode }) {
  const { theme, settings, updateSettings, history, removeHistory, clearHistory, favourites, toggleFavourite } = useMobile();
  const [search, setSearch] = useState('');
  const [selectedFinId, setSelectedFinId] = useState(FINANCE_CALCULATORS[0].id);
  const [selectedMathId, setSelectedMathId] = useState(MATH_CALCULATORS[0].id);
  const [selectedToolId, setSelectedToolId] = useState(HANDY_TOOLS_CATALOG[0].id);
  const [finInputs, setFinInputs] = useState({});
  const [mathInputs, setMathInputs] = useState({});
  const [toolInput, setToolInput] = useState('H2SO4');

  const activeFin = useMemo(
    () => FINANCE_CALCULATORS.find((f) => f.id === selectedFinId) || FINANCE_CALCULATORS[0],
    [selectedFinId]
  );

  const activeMath = useMemo(
    () => MATH_CALCULATORS.find((m) => m.id === selectedMathId) || MATH_CALCULATORS[0],
    [selectedMathId]
  );

  if (mode === 'finance') {
    const vals = {};
    activeFin.fields.forEach((f) => {
      vals[f.key] = parseFloat(finInputs[f.key] ?? f.defaultValue) || 0;
    });
    const res = activeFin.compute(vals);
    return (
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-xl font-bold text-white mb-3">20 Finance Calculators</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {FINANCE_CALCULATORS.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => {
                setSelectedFinId(c.id);
                setFinInputs({});
              }}
              className="px-3 py-2 rounded-xl mr-2 border"
              style={{ backgroundColor: c.id === activeFin.id ? theme.primary : theme.cardBg, borderColor: 'rgba(0,212,255,0.3)' }}
            >
              <Text className={`text-xs font-bold ${c.id === activeFin.id ? 'text-[#020024]' : 'text-white'}`}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View className="rounded-2xl p-4 border border-[#00D4FF]/30 bg-[#071B36]">
          <Text className="text-base font-bold text-white mb-2">{activeFin.name}</Text>
          {activeFin.fields.map((f) => (
            <View key={f.key} className="mb-2.5">
              <Text className="text-xs text-[#94B8D0] mb-1">{f.label}</Text>
              <TextInput
                keyboardType="numeric"
                value={String(finInputs[f.key] ?? f.defaultValue)}
                onChangeText={(txt) => setFinInputs((p) => ({ ...p, [f.key]: txt }))}
                className="px-3 py-2 rounded-xl text-white font-mono border border-[#00D4FF]/30 bg-[#020024]/70"
              />
            </View>
          ))}
          <View className="rounded-xl p-3 bg-[#020024]/80 border border-[#00D4FF]/40 mt-2">
            <Text className="text-xs text-[#94B8D0]">{res.primaryLabel}</Text>
            <Text className="text-xl font-bold" style={{ color: theme.primary }}>{res.primaryValue}</Text>
            <Text className="text-xs text-[#94B8D0] mt-1">{res.explanation}</Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  if (mode === 'math') {
    const vals = {};
    activeMath.fields.forEach((f) => {
      vals[f.key] = mathInputs[f.key] ?? f.defaultValue;
    });
    const res = activeMath.compute(vals);
    return (
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-xl font-bold text-white mb-3">22 Mathematics Calculators</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {MATH_CALCULATORS.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => {
                setSelectedMathId(c.id);
                setMathInputs({});
              }}
              className="px-3 py-2 rounded-xl mr-2 border"
              style={{ backgroundColor: c.id === activeMath.id ? theme.primary : theme.cardBg, borderColor: 'rgba(0,212,255,0.3)' }}
            >
              <Text className={`text-xs font-bold ${c.id === activeMath.id ? 'text-[#020024]' : 'text-white'}`}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View className="rounded-2xl p-4 border border-[#00D4FF]/30 bg-[#071B36]">
          <Text className="text-base font-bold text-white mb-2">{activeMath.name}</Text>
          {activeMath.fields.map((f) => (
            <View key={f.key} className="mb-2.5">
              <Text className="text-xs text-[#94B8D0] mb-1">{f.label}</Text>
              <TextInput
                keyboardType={f.type === 'number' ? 'numeric' : 'default'}
                value={String(mathInputs[f.key] ?? f.defaultValue)}
                onChangeText={(txt) => setMathInputs((p) => ({ ...p, [f.key]: txt }))}
                className="px-3 py-2 rounded-xl text-white font-mono border border-[#00D4FF]/30 bg-[#020024]/70"
              />
            </View>
          ))}
          <View className="rounded-xl p-3 bg-[#020024]/80 border border-[#00D4FF]/40 mt-2">
            <Text className="text-xs text-[#94B8D0]">{res.primaryLabel}</Text>
            <Text className="text-xl font-bold" style={{ color: theme.primary }}>{res.primaryValue}</Text>
            {res.metrics?.map((m) => (
              <Text key={m.label} className="text-xs text-white mt-1">{m.label}: {m.value}</Text>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  }

  if (mode === 'tools') {
    const filteredTools = HANDY_TOOLS_CATALOG.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));
    let quickOutput = '';
    if (selectedToolId === 'password-generator') quickOutput = generateSecurePassword({ length: 16 }).password;
    else if (selectedToolId === 'morse-code') quickOutput = textToMorse(toolInput);
    else if (selectedToolId === 'molar-mass') {
      try { quickOutput = `${parseChemicalMolarMass(toolInput).totalMass.toFixed(4)} g/mol`; } catch (e) { quickOutput = e.message; }
    } else {
      const found = HANDY_TOOLS_CATALOG.find((t) => t.id === selectedToolId);
      quickOutput = found ? `${found.name}: ${found.description}` : '';
    }
    return (
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-xl font-bold text-white mb-2">48 Handy Tools</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search 48 tools..."
          placeholderTextColor="#94B8D0"
          className="px-3.5 py-2.5 rounded-xl text-white border border-[#00D4FF]/30 bg-[#071B36] mb-3"
        />
        <TextInput
          value={toolInput}
          onChangeText={setToolInput}
          placeholder="Tool input (e.g. H2SO4 or TRAVIX)"
          placeholderTextColor="#94B8D0"
          className="px-3.5 py-2 rounded-xl text-white border border-[#00D4FF]/30 bg-[#020024] mb-3"
        />
        <View className="rounded-xl p-3 bg-[#020024]/80 border border-[#00D4FF]/40 mb-3">
          <Text className="text-xs text-[#00D4FF] font-mono">{quickOutput}</Text>
        </View>
        {filteredTools.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setSelectedToolId(t.id)}
            className="rounded-xl p-3 mb-2 border"
            style={{
              backgroundColor: selectedToolId === t.id ? '#00D4FF22' : theme.cardBg,
              borderColor: selectedToolId === t.id ? theme.primary : 'rgba(0,212,255,0.2)',
            }}
          >
            <Text className="text-sm font-bold text-white">{t.name}</Text>
            <Text className="text-xs text-[#94B8D0]">{t.description}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  if (mode === 'history') {
    return (
      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-xl font-bold text-white">History &amp; Favourites</Text>
          <TouchableOpacity onPress={clearHistory} className="px-3 py-1.5 rounded-xl border border-rose-400/50">
            <Text className="text-xs text-rose-300">Clear History</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-xs font-bold text-[#00D4FF] mb-2">Favourites ({favourites.length})</Text>
        {favourites.map((f) => (
          <TouchableOpacity key={f.id} onPress={() => toggleFavourite(f)} className="rounded-xl p-3 mb-2 bg-[#071B36] border border-[#00D4FF]/25">
            <Text className="text-xs font-bold text-white">{f.title}</Text>
          </TouchableOpacity>
        ))}
        <Text className="text-xs font-bold text-[#00D4FF] mt-3 mb-2">History ({history.length})</Text>
        {history.map((h) => (
          <TouchableOpacity key={h.id} onLongPress={() => removeHistory(h.id)} className="rounded-xl p-3 mb-2 bg-[#071B36] border border-[#00D4FF]/20">
            <Text className="text-xs font-bold text-white">{h.summary}</Text>
            <Text className="text-[11px] text-[#94B8D0]">{h.result}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  // Settings & 18 Themes
  return (
    <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
      <Text className="text-xl font-bold text-white mb-3">18 Themes &amp; Settings</Text>
      <TouchableOpacity
        onPress={() => updateSettings({ lightMode: !settings.lightMode })}
        className="py-3 rounded-xl items-center mb-4"
        style={{ backgroundColor: theme.primary }}
      >
        <Text className="text-xs font-bold text-[#020024]">
          {settings.lightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        </Text>
      </TouchableOpacity>
      <View className="flex-row flex-wrap justify-between">
        {TRAVIX_THEMES.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => updateSettings({ themeId: t.id })}
            className="w-[48%] rounded-xl p-3 mb-2.5 border"
            style={{
              backgroundColor: t.cardBg,
              borderColor: settings.themeId === t.id ? '#00D4FF' : 'rgba(255,255,255,0.15)',
            }}
          >
            <View className="flex-row gap-1.5 mb-1">
              <View className="h-4 w-4 rounded-full" style={{ backgroundColor: t.primary }} />
              <View className="h-4 w-4 rounded-full" style={{ backgroundColor: t.secondary }} />
            </View>
            <Text className="text-xs font-bold text-white">{t.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
