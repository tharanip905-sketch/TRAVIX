import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TravixProvider } from './context/TravixContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { UnitConverter } from './pages/UnitConverter';
import { CurrencyConverter } from './pages/CurrencyConverter';
import { GpsNavigation } from './pages/GpsNavigation';
import { CalculatorPage } from './pages/CalculatorPage';
import { ToolsPage } from './pages/ToolsPage';
import { FinancePage } from './pages/FinancePage';
import { MathPage } from './pages/MathPage';
import { HistoryPage } from './pages/HistoryPage';
import { FavouritesPage } from './pages/FavouritesPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <TravixProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/units" element={<UnitConverter />} />
            <Route path="/currency" element={<CurrencyConverter />} />
            <Route path="/navigation" element={<GpsNavigation />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/math" element={<MathPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/favourites" element={<FavouritesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TravixProvider>
  );
}

export default App;
