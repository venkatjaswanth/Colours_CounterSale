import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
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
    <div className="flex flex-col gap-5">
      {/* Page Title & Quick Reprint Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Counter Sale</h1>
          <p className="text-sm font-medium text-on-surface-variant">
            Select food items to build an order and generate a token.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReprintLatest}
          disabled={!latestBill}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-secondary/30 bg-secondary-container px-4 py-2 text-sm font-semibold text-on-secondary-container transition-colors hover:bg-secondary-container/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          <span>
            Reprint Latest Bill
            {latestBill ? ` (#${formatToken(latestBill.tokenNumber)})` : ''}
          </span>
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-error/30 bg-error-container px-4 py-3 text-xs font-semibold text-on-error-container">
          {error}
        </div>
      )}

      {/* 8/4 POS Split */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Search + Interactive Menu Grid */}
        <section aria-label="Menu items" className="flex flex-col gap-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-3">
            <label className="relative flex min-w-[220px] flex-1 items-center">
              <span className="sr-only">Quick search food items</span>
              <Search className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-on-surface-variant" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick search food items..."
                className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2 pl-10 pr-3 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-on-surface-variant">Active Menu:</span>
              <span className="inline-flex items-center rounded-full bg-success-container px-2.5 py-1 text-xs font-semibold text-on-success-container">
                {activeMenuItems.length} Items
              </span>
            </div>
          </div>

          {loadingMenu ? (
            <div className="flex h-48 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest text-sm font-medium text-on-surface-variant">
              Loading menu items...
            </div>
          ) : activeMenuItems.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest p-6 text-center text-on-surface-variant">
              <Utensils className="mb-2 h-8 w-8 opacity-40" />
              <p className="text-sm font-semibold text-on-surface">No active menu items found</p>
              <p className="text-xs">Try another search or add items in Manage Menu.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {activeMenuItems.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                const isSelected = Boolean(inCart);
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => addToCart(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        addToCart(item);
                      }
                    }}
                    className={`flex cursor-pointer flex-col justify-between gap-4 rounded-lg bg-surface-container-lowest p-4 transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isSelected
                        ? 'border-2 border-primary'
                        : 'border border-outline-variant hover:border-primary'
                    }`}
                  >
                    <div>
                      {item.imageUrl && !brokenImageIds[item.id] && (
                        <div className="mb-3 overflow-hidden rounded-md border border-outline-variant/60 bg-surface-container-low">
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
                      <header className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <h2 className="text-base font-semibold text-on-surface">{item.name}</h2>
                          {item.description && (
                            <p className="line-clamp-2 text-xs text-on-surface-variant">
                              {item.description}
                            </p>
                          )}
                        </div>
                        {inCart && (
                          <span className="inline-flex h-6 min-w-[28px] shrink-0 items-center justify-center rounded-full bg-secondary-container px-2 font-mono text-xs font-bold text-on-secondary-container tabular-nums">
                            {inCart.quantity}x
                          </span>
                        )}
                      </header>
                    </div>

                    <footer className="flex items-center justify-between gap-2 border-t border-outline-variant/60 pt-3">
                      <span className="font-mono text-xl font-bold text-primary tabular-nums">
                        {formatCurrency(item.price)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${
                          isSelected
                            ? 'bg-primary text-on-primary'
                            : 'border border-outline-variant bg-surface-container-low text-on-surface'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </span>
                    </footer>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right 4 Cols: Sticky Current Order Ticket */}
        <aside aria-label="Current order ticket" className="lg:sticky lg:top-6 lg:col-span-4">
          <div className="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
            <div className="flex items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-[18px] w-[18px] text-primary" />
                <h2 className="text-base font-bold text-on-surface">Current Order</h2>
                <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-secondary-container px-2 font-mono text-xs font-bold text-on-secondary-container tabular-nums">
                  {cartTotals.totalQuantity}
                </span>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-on-surface-variant transition-colors hover:text-error"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="max-h-[380px] min-h-[260px] divide-y divide-outline-variant/60 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 p-6 text-center">
                  <ShoppingCart className="h-8 w-8 text-on-surface-variant/40" />
                  <p className="text-sm font-semibold text-on-surface">Cart is empty</p>
                  <p className="max-w-[220px] text-xs text-on-surface-variant">
                    Tap any food item tile on the left to start building an order.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-on-surface">
                        {item.name}
                      </span>
                      <span className="font-mono text-xs font-bold text-on-surface-variant tabular-nums">
                        {formatCurrency(item.price)} each
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-on-surface transition-colors hover:border-primary hover:bg-primary hover:text-on-primary"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-sm font-bold text-on-surface tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-on-surface transition-colors hover:border-primary hover:bg-primary hover:text-on-primary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="w-16 text-right font-mono text-sm font-bold text-primary tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded p-1 text-on-surface-variant/60 hover:bg-error-container hover:text-on-error-container"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-outline-variant bg-surface-container-low p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-on-surface-variant">Total Items</span>
                <span className="font-mono text-sm font-bold text-on-surface tabular-nums">
                  {cartTotals.totalQuantity}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-outline-variant/70 pt-2">
                <span className="text-base font-bold text-on-surface">Grand Total</span>
                <span className="font-mono text-2xl font-bold text-primary tabular-nums">
                  {formatCurrency(cartTotals.grandTotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={cart.length === 0 || isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:bg-surface-container-high disabled:text-on-surface-variant"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isSubmitting ? 'Confirming...' : 'Confirm Order'}</span>
              </button>
            </div>
          </div>
        </aside>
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
