import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  ShoppingCart,
  Utensils,
} from 'lucide-react';
import { fetchMenuItems } from '../api/menuApi';
import { createBillRequest, fetchLatestBillRequest } from '../api/billsApi';
import { formatCurrency, formatToken } from '../utils/formatters';
import OrderConfirmedModal from '../components/pos/OrderConfirmedModal';
import PrintConfirmModal from '../components/receipt/PrintConfirmModal';

export default function CounterSalePage() {
  const [menuItems, setMenuItems] = useState([]);
  const [latestBill, setLatestBill] = useState(null);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [brokenImageIds, setBrokenImageIds] = useState({});
  const [confirmedBill, setConfirmedBill] = useState(null);
  const [showConfirmedModal, setShowConfirmedModal] = useState(false);
  const [printTargetBill, setPrintTargetBill] = useState(null);
  const [isReprintMode, setIsReprintMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadInitialData = useCallback(async () => {
    setLoadingMenu(true);
    setError('');
    try {
      const [menuRes, latestRes] = await Promise.all([
        fetchMenuItems(true),
        fetchLatestBillRequest().catch(() => ({ bill: null })),
      ]);
      setMenuItems(menuRes.items || []);
      setLatestBill(latestRes.bill || null);
    } catch (err) {
      setError(err.message || 'Failed to load counter menu');
    } finally {
      setLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const activeMenuItems = useMemo(
    () =>
      menuItems.filter(
        (item) =>
          item.isActive &&
          item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ),
    [menuItems, searchQuery]
  );

  const cartTotals = useMemo(() => {
    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const grandTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { totalQuantity, grandTotal };
  }, [cart]);

  const addToCart = (menuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === menuItem.id);
      if (existing) {
        return prev.map((c) =>
          c.id === menuItem.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...menuItem, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const clearCart = () => setCart([]);

  const handleConfirmOrder = async () => {
    if (cart.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    try {
      const payloadItems = cart.map((item) => ({
        menuItemId: item.id,
        quantity: item.quantity,
      }));
      const res = await createBillRequest(idempotencyKey, payloadItems);
      const savedBill = res.bill;
      setConfirmedBill(savedBill);
      setLatestBill(savedBill);
      setShowConfirmedModal(true);
      setCart([]);
      setIdempotencyKey(crypto.randomUUID());
    } catch (err) {
      setError(err.message || 'Failed to confirm order. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReprintLatest = async () => {
    setError('');
    try {
      const res = await fetchLatestBillRequest();
      if (!res.bill) return;
      setLatestBill(res.bill);
      setIsReprintMode(true);
      setPrintTargetBill(res.bill);
    } catch (err) {
      if (latestBill) {
        setIsReprintMode(true);
        setPrintTargetBill(latestBill);
      } else {
        setError(err.message || 'Failed to load latest bill');
      }
    }
  };

  const handleOpenPrintFromConfirmed = () => {
    setShowConfirmedModal(false);
    setIsReprintMode(false);
    setPrintTargetBill(confirmedBill);
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Counter Sale</h1>
          <p className="text-xs text-slate-500">
            Select food items to build an order and generate a token.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReprintLatest}
          disabled={!latestBill}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold tracking-wide text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>
            REPRINT LATEST BILL
            {latestBill ? ` (#${formatToken(latestBill.tokenNumber)})` : ''}
          </span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Main Split POS Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Active Menu Grid */}
        <div className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white lg:col-span-7 xl:col-span-8">
          <div className="border-b border-slate-200 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick search food items..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {loadingMenu ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate-400">
                Loading menu items...
              </div>
            ) : activeMenuItems.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center text-center text-slate-400">
                <Utensils className="mb-2 h-8 w-8 opacity-40" />
                <p className="text-sm font-medium text-slate-600">No active menu items found</p>
                <p className="text-xs">Try another search or add items in Manage Menu.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {activeMenuItems.map((item) => {
                  const inCart = cart.find((c) => c.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 transition-all ${
                        inCart
                          ? 'border-emerald-500 bg-emerald-50/40 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div>
                        {item.imageUrl && !brokenImageIds[item.id] && (
                          <div className="mb-2.5 overflow-hidden rounded-lg border border-slate-100 bg-slate-100">
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              loading="lazy"
                              onError={() =>
                                setBrokenImageIds((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="h-24 w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{item.name}</h3>
                          {inCart && (
                            <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums">
                              {inCart.quantity}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between pt-2">
                        <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                          {formatCurrency(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Current Order Cart */}
        <div className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white lg:col-span-5 xl:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Current Order</h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                {cartTotals.totalQuantity}
              </span>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-red-600 hover:text-red-700"
              >
                Clear Cart
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center text-slate-400">
                <ShoppingCart className="mb-2 h-8 w-8 opacity-30" />
                <p className="text-sm font-medium text-slate-600">Cart is empty</p>
                <p className="mt-0.5 text-xs">Click "Add" on any menu item to begin.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                        <p className="font-mono text-xs text-slate-500 tabular-nums">
                          {formatCurrency(item.price)} / item
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-bold text-slate-900 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Summary & Confirm */}
          <div className="border-t border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total Items</span>
                <span className="font-mono font-medium tabular-nums">
                  {cartTotals.totalQuantity}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-2">
                <span className="text-base font-bold text-slate-900">Grand Total</span>
                <span className="font-mono text-xl font-bold text-emerald-700 tabular-nums">
                  {formatCurrency(cartTotals.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmOrder}
              disabled={cart.length === 0 || isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isSubmitting ? 'Confirming...' : 'Confirm Order'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <OrderConfirmedModal
        isOpen={showConfirmedModal}
        onClose={() => setShowConfirmedModal(false)}
        bill={confirmedBill}
        onOpenPrint={handleOpenPrintFromConfirmed}
      />

      <PrintConfirmModal
        isOpen={Boolean(printTargetBill)}
        onClose={() => setPrintTargetBill(null)}
        bill={printTargetBill}
        isReprint={isReprintMode}
      />
    </div>
  );
}
