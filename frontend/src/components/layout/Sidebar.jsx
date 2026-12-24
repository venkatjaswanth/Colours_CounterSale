import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  UtensilsCrossed,
  Receipt,
  BarChart3,
  IndianRupee,
  LogOut,
  ShieldCheck,
  KeyRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { STALL_NAME } from '../../config/constants';
import ChangePasswordModal from './ChangePasswordModal';

const NAV_ITEMS = [
  { to: '/', label: 'Counter Sale', icon: ShoppingBag, end: true },
  { to: '/menu', label: 'Manage Menu', icon: UtensilsCrossed },
  { to: '/bills', label: 'Bills', icon: Receipt },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/revenue', label: 'Total Revenue', icon: IndianRupee },
];

export default function Sidebar({ isOpen, onClose }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between bg-primary p-4 text-on-primary transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-1 pt-1">
            <div className="flex items-center gap-3">
              <div className="inline-flex select-none items-center overflow-hidden rounded border border-on-primary-container/40">
                <span className="bg-surface-container-lowest px-1.5 py-0.5 text-xs font-bold tracking-wider text-primary">
                  COL
                </span>
                <span className="bg-primary-container px-1.5 py-0.5 text-xs font-bold tracking-wider text-on-primary">
                  OURS
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold leading-none text-on-primary">CounterPOS</span>
                <span className="mt-0.5 max-w-[115px] truncate text-[11px] font-medium leading-tight text-on-primary-container">
                  {STALL_NAME}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-on-primary-container hover:bg-primary-container hover:text-on-primary lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col gap-2">
            <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-on-primary-container/80">
              Operations
            </span>
            <nav aria-label="Operations" className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition-colors duration-100 ${
                      isActive
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'text-on-primary-container hover:bg-primary-container hover:text-on-primary'
                    }`
                  }
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Admin Footer */}
        <div className="flex flex-col gap-2 border-t border-on-primary-container/20 pt-4">
          <div className="flex items-center gap-3 rounded-md border border-on-primary-container/20 bg-primary-container/80 px-3 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-container text-on-success-container">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight text-on-primary">
                {admin?.username || 'admin'}
              </p>
              <p className="text-[11px] leading-tight text-on-primary-container">
                Stall Administrator
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-on-primary-container/30 px-3 py-2 text-xs font-semibold text-on-primary-container transition-colors hover:bg-primary-container hover:text-on-primary"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Change Password</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-on-primary-container/30 px-3 py-2 text-xs font-semibold text-on-primary-container transition-colors hover:bg-primary-container hover:text-on-primary"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </>
  );
}
