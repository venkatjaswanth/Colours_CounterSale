import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import ChangePasswordModal from './ChangePasswordModal';
import { useAuth } from '../../context/AuthContext';
import { STALL_NAME } from '../../config/constants';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-surface text-on-surface">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile Top Bar */}
        <header className="flex h-14 items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-2 text-primary transition-colors duration-150 hover:bg-surface-container-low"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-bold tracking-tight text-primary">{STALL_NAME}</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {admin?.mustChangePassword ? null : <Outlet />}
        </main>
      </div>

      <ChangePasswordModal
        isOpen={Boolean(admin?.mustChangePassword)}
        forceChange
      />
    </div>
  );
}
