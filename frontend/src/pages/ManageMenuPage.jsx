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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Manage Menu</h1>
          <p className="text-xs text-slate-500">
            {activeCount} active items • {archivedCount} archived
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Food Item</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Historical Data Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <span>
          Removing an item marks it as <strong>Archived</strong> instead of deleting it from the
          database, ensuring past bills, statistics, and historical revenue remain accurate.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
          />
          <span>Show Archived Items ({archivedCount})</span>
        </label>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Item Name</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-400">
                    Loading menu items...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                    No menu items match your filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.description && (
                        <p className="mt-0.5 max-w-md truncate text-xs text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            item.isActive ? setArchiveTarget(item) : handleRestore(item)
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                            item.isActive
                              ? 'border-red-200 text-red-600 hover:bg-red-50'
                              : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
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
