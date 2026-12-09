import './global.css';
import React, { useState } from 'react';
import { SafeAreaView, View, TouchableOpacity, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Home, ArrowLeftRight, Coins, Navigation, Calculator, Grid } from 'lucide-react-native';
import { MobileProvider, useMobile } from './src/context/MobileContext';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { UnitsScreen } from './src/screens/UnitsScreen';
import { CurrencyScreen } from './src/screens/CurrencyScreen';
import { NavigationScreen } from './src/screens/NavigationScreen';
import { CalculatorScreen } from './src/screens/CalculatorScreen';
import { MoreModulesScreen } from './src/screens/MoreModulesScreen';

const TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'units', label: 'Units', icon: ArrowLeftRight },
  { id: 'currency', label: 'FX', icon: Coins },
  { id: 'navigation', label: 'GPS', icon: Navigation },
  { id: 'calculator', label: 'Calc', icon: Calculator },
  { id: 'tools', label: 'More', icon: Grid },
];

function TravixMobileShell() {
  const { theme } = useMobile();
  const [route, setRoute] = useState('home');

  const renderScreen = () => {
    if (route === 'home') return <DashboardScreen onNavigate={setRoute} />;
    if (route === 'units') return <UnitsScreen />;
    if (route === 'currency') return <CurrencyScreen />;
    if (route === 'navigation') return <NavigationScreen />;
    if (route === 'calculator') return <CalculatorScreen />;
    return <MoreModulesScreen mode={route} />;
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.bgStart }}>
      <StatusBar style="light" />
      <View className="flex-1">{renderScreen()}</View>
      <View
        className="flex-row border-t px-2 py-2"
        style={{ backgroundColor: theme.cardBg, borderColor: 'rgba(0,212,255,0.25)' }}
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = route === t.id;
          return (
            <TouchableOpacity key={t.id} onPress={() => setRoute(t.id)} className="flex-1 items-center py-1">
              <Icon size={18} color={active ? theme.primary : '#94B8D0'} />
              <Text className="text-[10px] mt-0.5 font-semibold" style={{ color: active ? theme.primary : '#94B8D0' }}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <MobileProvider>
      <TravixMobileShell />
    </MobileProvider>
  );
}
