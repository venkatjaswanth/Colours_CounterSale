import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Archive, RotateCcw, Search, Info } from 'lucide-react';
import {
  archiveMenuItemRequest,
  createMenuItemRequest,
  fetchMenuItems,
  restoreMenuItemRequest,
  updateMenuItemRequest,
} from '../api/menuApi';
import { formatCurrency, formatDate } from '../utils/formatters';
import MenuFormModal from '../components/menu/MenuFormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function ManageMenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMenuItems(false);
      setMenuItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load menu items');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (!showArchived && !item.isActive) return false;
      return item.name.toLowerCase().includes(search.trim().toLowerCase());
    });
  }, [menuItems, search, showArchived]);

  const activeCount = menuItems.filter((i) => i.isActive).length;
  const archivedCount = menuItems.length - activeCount;

  const handleOpenAdd = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSave = async (data) => {
    setError('');
    try {
      if (editingItem) {
        const res = await updateMenuItemRequest(editingItem.id, data);
        setMenuItems((prev) => prev.map((i) => (i.id === editingItem.id ? res.item : i)));
      } else {
        const res = await createMenuItemRequest(data);
        setMenuItems((prev) => [res.item, ...prev]);
      }
    } catch (err) {
      setError(err.message || 'Failed to save menu item');
    }
  };

  const handleArchive = async (item) => {
    setError('');
    try {
      const res = await archiveMenuItemRequest(item.id);
      setMenuItems((prev) => prev.map((i) => (i.id === item.id ? res.item : i)));
    } catch (err) {
      setError(err.message || 'Failed to archive item');
    }
  };

  const handleRestore = async (item) => {
    setError('');
    try {
      const res = await restoreMenuItemRequest(item.id);
      setMenuItems((prev) => prev.map((i) => (i.id === item.id ? res.item : i)));
    } catch (err) {
      setError(err.message || 'Failed to restore item');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Manage Menu</h1>
          <p className="text-sm font-medium text-on-surface-variant">
            {activeCount} active items • {archivedCount} archived
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-colors duration-100 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Plus className="h-4 w-4" />
          <span>Add Food Item</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-error/30 bg-error-container px-4 py-2.5 text-xs font-semibold text-on-error-container">
          {error}
        </div>
      )}

      {/* Historical Data Notice */}
      <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm text-on-surface-variant">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        <span>
          Removing an item marks it as <strong className="font-semibold text-on-surface">Archived</strong>{' '}
          instead of deleting it from the database, ensuring past bills, statistics, and historical
          revenue remain accurate.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full max-w-sm">
          <span className="sr-only">Search menu items</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            className="w-full rounded-md border border-outline-variant bg-surface-container-lowest py-2 pl-9 pr-3 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </label>

        <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm font-semibold text-on-surface-variant">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
          />
          <span>Show Archived Items ({archivedCount})</span>
        </label>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Item Name
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Price
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Created
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                    Loading menu items...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-on-surface-variant">
                    No menu items match your filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="transition-colors duration-100 hover:bg-surface-container-low/60">
                    <td className="px-4 py-3.5">
                      <p className="text-base font-semibold text-on-surface">{item.name}</p>
                      {item.description && (
                        <p className="mt-0.5 max-w-md truncate text-xs text-on-surface-variant">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm font-bold text-on-surface tabular-nums">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isActive
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-on-surface-variant tabular-nums">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-low"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            item.isActive ? setArchiveTarget(item) : handleRestore(item)
                          }
                          className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                            item.isActive
                              ? 'border-error/30 bg-error-container/40 text-on-error-container hover:bg-error-container'
                              : 'border-success/30 bg-success-container text-on-success-container hover:bg-success-container/80'
                          }`}
                        >
                          {item.isActive ? (
                            <>
                              <Archive className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </>
                          ) : (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Restore</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MenuFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialItem={editingItem}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) handleArchive(archiveTarget);
        }}
        title="Archive Menu Item"
        message={
          archiveTarget
            ? `Are you sure you want to remove "${archiveTarget.name}" from Counter Sale? It will be archived so all historical bills, statistics, and revenue remain intact, and you can restore it anytime.`
            : ''
        }
        confirmLabel="Archive Item"
      />
    </div>
  );
}
