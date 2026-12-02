import { useRef, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type SortField,
  type SortOrder,
} from '../types/expense';
import {
  downloadExpensesCsv,
  downloadExpensesJson,
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
} from '../utils/format';

interface ExpenseTableProps {
  expenses: Expense[];
  totalCount: number;
  loading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedMonth: string;
  onMonthChange: (value: string) => void;
  availableMonths: string[];
  sortField: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField) => void;
  onResetFilters: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onOpenAddModal: () => void;
  onLoadSampleData: () => Promise<void>;
  onImportJson: (file: File) => Promise<void>;
  hasActiveFilters: boolean;
}

export function ExpenseTable({
  expenses,
  totalCount,
  loading,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedMonth,
  onMonthChange,
  availableMonths,
  sortField,
  sortOrder,
  onSortChange,
  onResetFilters,
  onEdit,
  onDelete,
  onOpenAddModal,
  onLoadSampleData,
  onImportJson,
  hasActiveFilters,
}: ExpenseTableProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function renderSortIcon(field: SortField) {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
    );
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await onImportJson(file);
  }

  const filteredSum = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section
      aria-labelledby="expense-ledger-heading"
      className="rounded-xl border border-slate-200/90 bg-white"
    >
      {/* Header & Import/Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 id="expense-ledger-heading" className="text-base font-semibold text-slate-900">
            Expense Ledger
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Showing {expenses.length} of {totalCount}{' '}
            {totalCount === 1 ? 'record' : 'records'}
            {expenses.length > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span>Subtotal {formatCurrency(filteredSum)}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelect}
            className="hidden"
            aria-label="Import expenses JSON file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={() => downloadExpensesJson(expenses)}
            disabled={expenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => downloadExpensesCsv(expenses)}
            disabled={expenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title or note..."
            aria-label="Search expenses by title or note"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          >
            <option value="all">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            aria-label="Filter by month"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          >
            <option value="all">All Months</option>
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {formatMonthLabel(month)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center lg:col-span-1 lg:justify-end">
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            title="Reset all filters"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 lg:w-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="lg:hidden">Reset</span>
          </button>
        </div>
      </div>

      {/* Table / Loading / Empty States */}
      {loading ? (
        <div className="divide-y divide-slate-100 px-5 py-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 py-3.5">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : totalCount === 0 ? (
        <div className="px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-slate-900">No expenses recorded yet</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Start tracking your daily spending in Taka (৳) by logging your first expense, or load sample records to explore filters and category summaries.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log First Expense</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <span>Load Sample Data</span>
            </button>
          </div>
        </div>
      ) : expenses.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-slate-900">No matching expenses found</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Try adjusting your search query, category filter, or selected month.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/40 text-xs font-medium text-slate-600">
                <th scope="col" className="px-5 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange('date')}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
                  >
                    <span>Date</span>
                    {renderSortIcon('date')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange('title')}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
                  >
                    <span>Title</span>
                    {renderSortIcon('title')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange('category')}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
                  >
                    <span>Category</span>
                    {renderSortIcon('category')}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSortChange('amount')}
                    className="inline-flex items-center justify-end gap-1.5 font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
                  >
                    <span>Amount (৳)</span>
                    {renderSortIcon('amount')}
                  </button>
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {expenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="group transition-colors hover:bg-slate-50/90"
                >
                  <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                    {formatDisplayDate(expense.date)}
                  </td>
                  <td className="px-4 py-3 max-w-xs sm:max-w-sm">
                    <div className="font-medium text-slate-900 truncate">
                      {expense.title}
                    </div>
                    {expense.note && (
                      <div className="mt-0.5 text-xs text-slate-500 truncate">
                        {expense.note}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700 whitespace-nowrap">
                    {expense.category}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(expense)}
                        aria-label={`Edit ${expense.title}`}
                        title="Edit expense"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(expense)}
                        aria-label={`Delete ${expense.title}`}
                        title="Delete expense"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <td colSpan={3} className="px-5 py-3">
                  Total ({expenses.length} {expenses.length === 1 ? 'transaction' : 'transactions'})
                </td>
                <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(filteredSum)}
                </td>
                <td className="px-5 py-3" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
