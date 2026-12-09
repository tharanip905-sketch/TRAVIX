import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { evaluateExpression, formatCalcNumber } from '@travix/shared';
import { useMobile } from '../context/MobileContext';

const KEYS = [
  ['sin(', 'cos(', 'tan(', '√('],
  ['ln(', 'log(', '^', 'pi'],
  ['C', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', 'DEL', '='],
];

export function CalculatorScreen() {
  const { theme, addHistory, history } = useMobile();
  const [expr, setExpr] = useState('sin(30) + sqrt(144)');
  const [angleMode, setAngleMode] = useState('DEG');

  const evaluated = useMemo(() => {
    try {
      return formatCalcNumber(evaluateExpression(expr, { angleMode }));
    } catch {
      return '...';
    }
  }, [expr, angleMode]);

  const onKey = async (k) => {
    if (k === 'C') setExpr('');
    else if (k === 'DEL') setExpr((p) => p.slice(0, -1));
    else if (k === '=') {
      if (evaluated !== '...') {
        await addHistory({ type: 'calculator', category: `Calc (${angleMode})`, summary: expr, result: `= ${evaluated}` });
        setExpr(evaluated);
      }
    } else {
      setExpr((p) => p + k);
    }
  };

  return (
    <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 32 }}>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-xl font-bold text-white">Calculator</Text>
        <TouchableOpacity
          onPress={() => setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'))}
          className="px-3 py-1.5 rounded-xl border border-[#00D4FF]/40"
        >
          <Text className="text-xs font-bold text-[#00D4FF]">{angleMode}</Text>
        </TouchableOpacity>
      </View>

      <View className="rounded-2xl p-4 border border-[#00D4FF]/35 bg-[#071B36] mb-3">
        <TextInput
          value={expr}
          onChangeText={setExpr}
          className="text-right text-lg text-white font-mono"
          placeholder="0"
          placeholderTextColor="#94B8D0"
        />
        <Text className="text-right text-2xl font-bold mt-2" style={{ color: theme.primary }}>
          = {evaluated}
        </Text>
      </View>

      <View className="gap-2 mb-4">
        {KEYS.map((row, ri) => (
          <View key={ri} className="flex-row gap-2">
            {row.map((k) => (
              <TouchableOpacity
                key={k}
                onPress={() => onKey(k)}
                className="flex-1 py-3 rounded-xl items-center border"
                style={{
                  backgroundColor: k === '=' ? theme.primary : theme.cardBg,
                  borderColor: 'rgba(0,212,255,0.25)',
                }}
              >
                <Text className={`text-sm font-bold ${k === '=' ? 'text-[#020024]' : 'text-white'}`}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      <Text className="text-xs font-bold text-white mb-2">Recent Calculations</Text>
      {history
        .filter((h) => h.type === 'calculator')
        .slice(0, 6)
        .map((h) => (
          <TouchableOpacity key={h.id} onPress={() => setExpr(h.summary)} className="rounded-xl p-2.5 mb-1.5 bg-[#071B36] border border-[#00D4FF]/20">
            <Text className="text-xs text-[#94B8D0]">{h.summary}</Text>
            <Text className="text-xs font-bold text-[#00D4FF]">{h.result}</Text>
          </TouchableOpacity>
        ))}
    </ScrollView>
  );
}
