import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage/index';
import { RideLogPage } from './pages/RideLogPage/index';
import { WeightLogPage } from './pages/WeightLogPage/index';
import { EquipmentPage } from './pages/EquipmentPage/index';
import { SettingsPage } from './pages/SettingsPage/index';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/rides" element={<RideLogPage />} />
        <Route path="/weight" element={<WeightLogPage />} />
        <Route path="/equipment" element={<EquipmentPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Layout>
  );
}
