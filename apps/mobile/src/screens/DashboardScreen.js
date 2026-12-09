import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import {
  ArrowLeftRight,
  Coins,
  Navigation,
  Calculator,
  Wrench,
  Landmark,
  Sigma,
  History,
  Star,
  Settings,
} from 'lucide-react-native';
import { evaluateExpression, formatCalcNumber } from '@travix/shared';
import { useMobile } from '../context/MobileContext';

const MODULES = [
  { id: 'units', title: 'Unit Converter', sub: '87 Categories', icon: ArrowLeftRight },
  { id: 'currency', title: 'Currency', sub: '145 + Metals', icon: Coins },
  { id: 'navigation', title: 'GPS Maps', sub: 'Routes & Google Maps', icon: Navigation },
  { id: 'calculator', title: 'Calculator', sub: 'Basic & Scientific', icon: Calculator },
  { id: 'tools', title: '48 Tools', sub: 'Resistor, Periodic, Compass...', icon: Wrench },
  { id: 'finance', title: 'Finance', sub: '20 Calculators', icon: Landmark },
  { id: 'math', title: 'Mathematics', sub: '22 Calculators', icon: Sigma },
  { id: 'history', title: 'History', sub: 'Saved & Favourites', icon: History },
  { id: 'settings', title: 'Themes', sub: '18 Themes + Modes', icon: Settings },
];

export function DashboardScreen({ onNavigate }) {
  const { theme, history, favourites } = useMobile();
  const [quickExpr, setQuickExpr] = useState('1250 * 1.18');
  const [search, setSearch] = useState('');

  const quickVal = useMemo(() => {
    try {
      return formatCalcNumber(evaluateExpression(quickExpr));
    } catch {
      return '...';
    }
  }, [quickExpr]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? MODULES.filter((m) => m.title.toLowerCase().includes(q) || m.sub.toLowerCase().includes(q)) : MODULES;
  }, [search]);

  return (
    <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
      {/* TRAVIX Header */}
      <View
        className="rounded-3xl p-5 mb-4 border"
        style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.3)' }}
      >
        <Text className="text-2xl font-extrabold tracking-widest text-white">TRAVIX</Text>
        <Text className="text-[11px] tracking-widest mt-1" style={{ color: theme.primary }}>
          CONVERT • CALCULATE • NAVIGATE
        </Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search modules..."
          placeholderTextColor="#94B8D0"
          className="mt-4 px-4 py-2.5 rounded-xl text-white border border-[#00D4FF]/30 bg-[#020024]/70"
        />
      </View>

      {/* GPS Shortcut */}
      <TouchableOpacity
        onPress={() => onNavigate('navigation')}
        className="rounded-2xl p-4 mb-4 flex-row items-center justify-between"
        style={{ backgroundColor: theme.primary }}
      >
        <View>
          <Text className="text-base font-bold text-[#020024]">GPS Navigation</Text>
          <Text className="text-xs text-[#020024]/80">On-demand location, routes &amp; Google Maps</Text>
        </View>
        <Navigation size={24} color="#020024" />
      </TouchableOpacity>

      {/* Quick Calculator */}
      <View
        className="rounded-2xl p-4 mb-4 border"
        style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.25)' }}
      >
        <Text className="text-sm font-semibold text-white mb-2">Quick Calculator</Text>
        <TextInput
          value={quickExpr}
          onChangeText={setQuickExpr}
          placeholder="Enter expression..."
          placeholderTextColor="#94B8D0"
          className="px-3 py-2 rounded-xl text-white font-mono border border-[#00D4FF]/25 bg-[#020024]/70"
        />
        <Text className="text-xl font-bold mt-2 text-right" style={{ color: theme.primary }}>
          = {quickVal}
        </Text>
      </View>

      {/* Category Cards */}
      <View className="flex-row flex-wrap justify-between">
        {filteredModules.map((mod) => {
          const Icon = mod.icon;
          return (
            <TouchableOpacity
              key={mod.id}
              onPress={() => onNavigate(mod.id)}
              className="w-[48.5%] rounded-2xl p-4 mb-3 border"
              style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.25)' }}
            >
              <Icon size={22} color={theme.primary} />
              <Text className="text-sm font-bold text-white mt-2">{mod.title}</Text>
              <Text className="text-[11px] mt-0.5" style={{ color: theme.muted }}>
                {mod.sub}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Recent & Favourites Summary */}
      <View
        className="rounded-2xl p-4 mt-2 border"
        style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.2)' }}
      >
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-sm font-bold text-white">Activity &amp; Pins</Text>
          <Star size={16} color={theme.primary} />
        </View>
        <Text className="text-xs" style={{ color: theme.muted }}>
          Saved History: {history.length} • Pinned Favourites: {favourites.length}
        </Text>
      </View>
    </ScrollView>
  );
}
