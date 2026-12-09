import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { ArrowLeftRight, Star, Save } from 'lucide-react-native';
import { UNIT_CATEGORIES, convertUnitValue } from '@travix/shared';
import { useMobile } from '../context/MobileContext';

export function UnitsScreen() {
  const { theme, addHistory, toggleFavourite, favourites } = useMobile();
  const [catSearch, setCatSearch] = useState('');
  const [selectedCatId, setSelectedCatId] = useState('length');
  const [inputVal, setInputVal] = useState('1');

  const category = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === selectedCatId) || UNIT_CATEGORIES[0],
    [selectedCatId]
  );

  const [fromId, setFromId] = useState(category.units[0].id);
  const [toId, setToId] = useState(category.units[1]?.id || category.units[0].id);

  const selectCategory = (cat) => {
    setSelectedCatId(cat.id);
    setFromId(cat.units[0].id);
    setToId(cat.units[1]?.id || cat.units[0].id);
    setInputVal(cat.kind === 'radix' ? '255' : '1');
  };

  const filteredCats = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return q ? UNIT_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)) : UNIT_CATEGORIES;
  }, [catSearch]);

  const result = useMemo(
    () => convertUnitValue(inputVal, fromId, toId, category),
    [inputVal, fromId, toId, category]
  );

  const favId = `fav-unit-${category.id}-${fromId}-${toId}`;
  const isFav = favourites.some((f) => f.id === favId);

  return (
    <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
      <Text className="text-xl font-bold text-white mb-1">Unit Converter (87 Categories)</Text>
      <TextInput
        value={catSearch}
        onChangeText={setCatSearch}
        placeholder="Search 87 unit categories..."
        placeholderTextColor="#94B8D0"
        className="px-3.5 py-2.5 rounded-xl text-white border border-[#00D4FF]/30 bg-[#071B36] mb-3"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        {filteredCats.slice(0, 30).map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => selectCategory(cat)}
            className="px-3.5 py-2 rounded-xl mr-2 border"
            style={{
              backgroundColor: cat.id === category.id ? theme.primary : theme.cardBg,
              borderColor: 'rgba(0,212,255,0.3)',
            }}
          >
            <Text className={`text-xs font-bold ${cat.id === category.id ? 'text-[#020024]' : 'text-white'}`}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View className="rounded-2xl p-4 border mb-4" style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.3)' }}>
        <Text className="text-base font-bold text-white mb-2">{category.name}</Text>
        <TextInput
          value={inputVal}
          onChangeText={setInputVal}
          keyboardType={category.kind === 'radix' ? 'default' : 'numeric'}
          placeholder="Enter value"
          placeholderTextColor="#94B8D0"
          className="px-4 py-3 rounded-xl text-lg text-white font-mono border border-[#00D4FF]/30 bg-[#020024]/70 mb-3"
        />

        <Text className="text-xs text-[#94B8D0] mb-1">From Unit</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {category.units.map((u) => (
            <TouchableOpacity
              key={u.id}
              onPress={() => setFromId(u.id)}
              className="px-3 py-1.5 rounded-lg mr-2 border"
              style={{
                backgroundColor: fromId === u.id ? theme.primary : '#020024',
                borderColor: 'rgba(0,212,255,0.3)',
              }}
            >
              <Text className={`text-xs font-semibold ${fromId === u.id ? 'text-[#020024]' : 'text-white'}`}>
                {u.symbol}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          onPress={() => {
            setFromId(toId);
            setToId(fromId);
          }}
          className="self-center px-4 py-2 rounded-xl mb-3 flex-row items-center gap-2"
          style={{ backgroundColor: theme.primary }}
        >
          <ArrowLeftRight size={16} color="#020024" />
          <Text className="text-xs font-bold text-[#020024]">Swap</Text>
        </TouchableOpacity>

        <Text className="text-xs text-[#94B8D0] mb-1">To Unit</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
          {category.units.map((u) => (
            <TouchableOpacity
              key={u.id}
              onPress={() => setToId(u.id)}
              className="px-3 py-1.5 rounded-lg mr-2 border"
              style={{
                backgroundColor: toId === u.id ? theme.primary : '#020024',
                borderColor: 'rgba(0,212,255,0.3)',
              }}
            >
              <Text className={`text-xs font-semibold ${toId === u.id ? 'text-[#020024]' : 'text-white'}`}>
                {u.symbol}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View className="rounded-xl p-4 bg-[#020024]/80 border border-[#00D4FF]/40 mb-3">
          <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
            {result.text || '0'} {result.toUnit?.symbol}
          </Text>
          <Text className="text-xs text-[#94B8D0] mt-1">{result.formula}</Text>
        </View>

        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() =>
              toggleFavourite({
                id: favId,
                type: 'unit',
                title: `${category.name}: ${result.fromUnit?.symbol} → ${result.toUnit?.symbol}`,
              })
            }
            className="flex-1 py-2.5 rounded-xl border border-[#00D4FF]/40 flex-row items-center justify-center gap-2"
          >
            <Star size={14} color={theme.primary} />
            <Text className="text-xs font-bold text-white">{isFav ? 'Pinned' : 'Favourite'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              addHistory({
                type: 'unit',
                category: category.name,
                summary: `${inputVal} ${result.fromUnit?.symbol} → ${result.text} ${result.toUnit?.symbol}`,
                result: result.formula,
              })
            }
            className="flex-1 py-2.5 rounded-xl flex-row items-center justify-center gap-2"
            style={{ backgroundColor: theme.primary }}
          >
            <Save size={14} color="#020024" />
            <Text className="text-xs font-bold text-[#020024]">Save History</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
