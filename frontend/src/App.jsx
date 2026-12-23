import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/LoginPage';
import CounterSalePage from './pages/CounterSalePage';
import ManageMenuPage from './pages/ManageMenuPage';
import BillsPage from './pages/BillsPage';
import StatisticsPage from './pages/StatisticsPage';
import TotalRevenuePage from './pages/TotalRevenuePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<CounterSalePage />} />
              <Route path="/menu" element={<ManageMenuPage />} />
              <Route path="/bills" element={<BillsPage />} />
              <Route path="/statistics" element={<StatisticsPage />} />
              <Route path="/revenue" element={<TotalRevenuePage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
