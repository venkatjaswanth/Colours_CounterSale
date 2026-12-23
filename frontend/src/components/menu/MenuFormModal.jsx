import { useEffect, useState } from 'react';
import Modal from '../common/Modal';

export default function MenuFormModal({ isOpen, onClose, initialItem, onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(initialItem?.name || '');
      setDescription(initialItem?.description || '');
      setPrice(initialItem ? String(initialItem.price) : '');
      setImageUrl(initialItem?.imageUrl || '');
      setError('');
    }
  }, [isOpen, initialItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim()) {
      setError('Item name is required.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Please enter a valid non-negative price.');
      return;
    }

    onSave({
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      imageUrl: imageUrl.trim(),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialItem ? 'Edit Menu Item' : 'Add New Menu Item'}
      subtitle={
        initialItem
          ? 'Price changes apply to future orders only; past bills remain unchanged.'
          : 'New items are immediately available in Counter Sale.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Item Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Dum Biryani"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Price (₹) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 150"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Description (Optional)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short item description"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Image URL (Optional)
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {initialItem ? 'Save Changes' : 'Add Item'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
