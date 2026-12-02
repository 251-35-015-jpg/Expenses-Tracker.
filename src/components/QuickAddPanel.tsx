import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { EXPENSE_CATEGORIES, type ExpenseCategory, type ExpenseInput } from '../types/expense';
import { getTodayDateString } from '../utils/format';

interface QuickAddPanelProps {
  onAddExpense: (input: ExpenseInput) => Promise<void>;
}

export function QuickAddPanel({ onAddExpense }: QuickAddPanelProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [date, setDate] = useState(getTodayDateString);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const parsedAmount = Number.parseFloat(amount);

    if (!trimmedTitle) {
      setError('Please enter an expense title.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid positive amount greater than ৳0.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddExpense({
        title: trimmedTitle,
        amount: Math.round(parsedAmount * 100) / 100,
        category,
        date,
        note: note.trim(),
      });
      setTitle('');
      setAmount('');
      setNote('');
      setDate(getTodayDateString());
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save expense.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="quick-add-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div>
          <h2 id="quick-add-heading" className="text-base font-semibold text-slate-900">
            Record Expense
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Log a daily purchase to your local ledger
          </p>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Saved</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div>
          <label htmlFor="quick-title" className="block text-xs font-medium text-slate-700">
            Title
          </label>
          <input
            id="quick-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lunch at campus canteen"
            maxLength={120}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="quick-amount" className="block text-xs font-medium text-slate-700">
              Amount (৳)
            </label>
            <div className="relative mt-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm font-medium text-slate-500"
              >
                ৳
              </span>
              <input
                id="quick-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-7 pr-3 font-mono text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="quick-date" className="block text-xs font-medium text-slate-700">
              Date
            </label>
            <input
              id="quick-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="quick-category" className="block text-xs font-medium text-slate-700">
            Category
          </label>
          <select
            id="quick-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quick-note" className="block text-xs font-medium text-slate-700">
            Note <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="quick-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Receipt detail or payment method"
            maxLength={240}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
        >
          {submitting ? 'Saving...' : 'Save Expense'}
        </button>
      </form>
    </section>
  );
}
