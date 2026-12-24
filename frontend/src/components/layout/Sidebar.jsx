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
          className="fixed inset-0 z-30 bg-primary/50 backdrop-blur-[1px] transition-opacity duration-150 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-primary to-[#152063] text-on-primary transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex h-16 items-center justify-between border-b border-on-primary-container/20 px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/colours-logo.png"
                alt="COLOURS"
                className="h-8 w-auto shrink-0 rounded-sm border border-on-primary-container/30 object-contain"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight text-on-primary leading-none">
                  CounterPOS
                </p>
                <p className="mt-0.5 max-w-[115px] truncate text-[11px] font-medium text-on-primary-container">
                  {STALL_NAME}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm p-1 text-on-primary-container transition-colors duration-150 hover:bg-primary-container hover:text-on-primary lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 px-3 py-5" aria-label="Operations">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-on-primary-container/75">
              Operations
            </p>
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-all duration-150 ease-out ${
                    isActive
                      ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                      : 'text-on-primary-container hover:bg-primary-container hover:text-on-primary'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Admin Footer */}
        <div className="border-t border-on-primary-container/20 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-md border border-on-primary-container/20 bg-primary-container/80 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-container text-on-success-container">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-on-primary leading-tight">
                {admin?.username || 'admin'}
              </p>
              <p className="text-[11px] text-on-primary-container">Stall Administrator</p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowPasswordModal(true)}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-on-primary-container/30 px-3 py-2 text-xs font-semibold text-on-primary-container transition-colors duration-150 hover:bg-primary-container hover:text-on-primary"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Change Password</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-on-primary-container/30 px-3 py-2 text-xs font-semibold text-on-primary-container transition-colors duration-150 hover:border-error-container/50 hover:bg-error/25 hover:text-error-container"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </>
  );
}
