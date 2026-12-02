import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Expense } from '../types/expense';
import { formatCurrency, formatDisplayDate } from '../utils/format';

interface ConfirmDeleteModalProps {
  expense: Expense | null;
  onCancel: () => void;
  onConfirm: (id: number) => Promise<void>;
}

export function ConfirmDeleteModal({
  expense,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!expense) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !deleting) {
        onCancel();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expense, deleting, onCancel]);

  if (!expense) return null;

  async function handleConfirm() {
    if (!expense) return;
    setDeleting(true);
    try {
      await onConfirm(expense.id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="delete-modal-title" className="text-base font-semibold text-slate-900">
                Delete Expense
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Are you sure you want to remove this record? This action updates your local ledger immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close confirmation"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <p className="truncate text-sm font-medium text-slate-900">{expense.title}</p>
            <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
              {formatCurrency(expense.amount)}
            </p>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            <span>{expense.category}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">{formatDisplayDate(expense.date)}</span>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
          >
            {deleting ? 'Deleting...' : 'Delete Record'}
          </button>
        </div>
      </div>
    </div>
  );
}
