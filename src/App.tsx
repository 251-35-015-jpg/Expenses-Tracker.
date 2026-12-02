import { useCallback, useEffect, useMemo, useState } from 'react';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { CategoryReportView } from './components/CategoryReportView';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { ExpenseFormModal } from './components/ExpenseFormModal';
import { ExpenseTable } from './components/ExpenseTable';
import { Header } from './components/Header';
import { QuickAddPanel } from './components/QuickAddPanel';
import { ScreenshotsModal } from './components/ScreenshotsModal';
import { SummaryCards } from './components/SummaryCards';
import type {
  Expense,
  ExpenseCategory,
  ExpenseInput,
  SortField,
  SortOrder,
  ViewMode,
} from './types/expense';
import { getCurrentMonthKey, getPreviousMonthKey } from './utils/format';

const VIEW_META: Record<ViewMode, { title: string; subtitle: string }> = {
  overview: {
    title: 'Spending Overview',
    subtitle: 'Daily expense ledger and category breakdown in Bangladeshi Taka (৳)',
  },
  transactions: {
    title: 'Transactions Ledger',
    subtitle: 'Search, filter, sort, and export your saved Taka (৳) expense records',
  },
  categories: {
    title: 'Category & Monthly Report',
    subtitle: 'Track spending distribution across categories and monthly trends in ৳',
  },
};

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ViewMode>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [screenshotsOpen, setScreenshotsOpen] = useState(false);

  const currentMonthKey = getCurrentMonthKey();
  const previousMonthKey = getPreviousMonthKey();

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const response = await fetch('/api/expenses');
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load expenses.');
      }
      setExpenses(Array.isArray(data.expenses) ? data.expenses : []);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to reach local expense storage.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  async function handleSaveExpense(input: ExpenseInput, existingId?: number) {
    setErrorBanner(null);
    const isEdit = typeof existingId === 'number';
    const url = isEdit ? `/api/expenses/${existingId}` : '/api/expenses';
    const method = isEdit ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to save expense.');
    }
    if (Array.isArray(data.expenses)) {
      setExpenses(data.expenses);
    }
  }

  async function handleConfirmDelete(id: number) {
    setErrorBanner(null);
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete expense.');
      }
      if (Array.isArray(data.expenses)) {
        setExpenses(data.expenses);
      }
      setDeletingExpense(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete expense.');
    }
  }

  async function handleLoadSampleData() {
    setErrorBanner(null);
    try {
      const response = await fetch('/api/expenses/seed', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load sample expenses.');
      }
      if (Array.isArray(data.expenses)) {
        setExpenses(data.expenses);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load sample expenses.');
    }
  }

  async function handleImportJson(file: File) {
    setErrorBanner(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const response = await fetch('/api/expenses/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses: parsed, mode: 'merge' }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to import JSON file.');
      }
      if (Array.isArray(data.expenses)) {
        setExpenses(data.expenses);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Invalid JSON file. Expected an array of expenses.'
      );
    }
  }

  const availableMonths = useMemo(() => {
    const months = new Set<string>([currentMonthKey]);
    for (const item of expenses) {
      if (item.date && item.date.length >= 7) {
        months.add(item.date.slice(0, 7));
      }
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [expenses, currentMonthKey]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedMonth !== 'all';

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = expenses.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedMonth !== 'all' && !item.date.startsWith(selectedMonth)) {
        return false;
      }
      if (q) {
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesNote = (item.note || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesNote) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'date') {
        cmp = a.date.localeCompare(b.date) || a.id - b.id;
      } else if (sortField === 'amount') {
        cmp = a.amount - b.amount;
      } else if (sortField === 'category') {
        cmp = a.category.localeCompare(b.category);
      } else {
        cmp = a.title.localeCompare(b.title);
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [expenses, searchQuery, selectedCategory, selectedMonth, sortField, sortOrder]);

  function handleSortChange(field: SortField) {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder(field === 'date' || field === 'amount' ? 'desc' : 'asc');
    }
  }

  function handleResetFilters() {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedMonth('all');
  }

  function handleOpenAddModal() {
    setEditingExpense(null);
    setFormModalOpen(true);
  }

  function handleOpenEditModal(expense: Expense) {
    setEditingExpense(expense);
    setFormModalOpen(true);
  }

  function handleJumpToCategory(category: ExpenseCategory) {
    setSelectedCategory(category);
    setActiveView('transactions');
  }

  function handleJumpToMonth(monthKey: string) {
    setSelectedMonth(monthKey);
    setActiveView('transactions');
  }

  const pageMeta = VIEW_META[activeView];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-slate-900">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenAddModal={handleOpenAddModal}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {/* Clean Page Header & Quick Period Switch */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
              {pageMeta.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{pageMeta.subtitle}</p>
          </div>

          {activeView !== 'categories' && (
            <div
              role="group"
              aria-label="Quick period filter"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white p-1"
            >
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedMonth === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Time
              </button>
              <button
                type="button"
                onClick={() => setSelectedMonth(currentMonthKey)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedMonth === currentMonthKey
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setSelectedMonth(previousMonthKey)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedMonth === previousMonthKey
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Last Month
              </button>
            </div>
          )}
        </div>

        {errorBanner && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-xs font-semibold text-red-900 hover:underline whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <SummaryCards
          filteredExpenses={filteredExpenses}
          allExpenses={expenses}
          hasActiveFilters={hasActiveFilters}
          selectedMonth={selectedMonth}
        />

        {activeView === 'overview' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-4">
              <QuickAddPanel onAddExpense={(input) => handleSaveExpense(input)} />
              <CategoryBreakdown
                expenses={filteredExpenses}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
            </div>

            <div className="lg:col-span-8">
              <ExpenseTable
                expenses={filteredExpenses}
                totalCount={expenses.length}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
                availableMonths={availableMonths}
                sortField={sortField}
                sortOrder={sortOrder}
                onSortChange={handleSortChange}
                onResetFilters={handleResetFilters}
                onEdit={handleOpenEditModal}
                onDelete={setDeletingExpense}
                onOpenAddModal={handleOpenAddModal}
                onLoadSampleData={handleLoadSampleData}
                onImportJson={handleImportJson}
                hasActiveFilters={hasActiveFilters}
              />
            </div>
          </div>
        )}

        {activeView === 'transactions' && (
          <div className="mt-6">
            <ExpenseTable
              expenses={filteredExpenses}
              totalCount={expenses.length}
              loading={loading}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedMonth={selectedMonth}
              onMonthChange={setSelectedMonth}
              availableMonths={availableMonths}
              sortField={sortField}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
              onResetFilters={handleResetFilters}
              onEdit={handleOpenEditModal}
              onDelete={setDeletingExpense}
              onOpenAddModal={handleOpenAddModal}
              onLoadSampleData={handleLoadSampleData}
              onImportJson={handleImportJson}
              hasActiveFilters={hasActiveFilters}
            />
          </div>
        )}

        {activeView === 'categories' && (
          <div className="mt-6">
            <CategoryReportView
              expenses={expenses}
              onFilterByCategory={handleJumpToCategory}
              onFilterByMonth={handleJumpToMonth}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>Expenses Tracker · Personal Spending Ledger (BDT ৳)</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setScreenshotsOpen(true)}
              className="font-medium text-teal-700 hover:text-teal-800 hover:underline whitespace-nowrap"
            >
              Project Screenshots (3)
            </button>
            <span aria-hidden="true">·</span>
            <span>Data stored locally in JSON</span>
          </div>
        </div>
      </footer>

      <ExpenseFormModal
        isOpen={formModalOpen}
        editingExpense={editingExpense}
        onClose={() => {
          setFormModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
      />

      <ConfirmDeleteModal
        expense={deletingExpense}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
      />

      <ScreenshotsModal
        isOpen={screenshotsOpen}
        onClose={() => setScreenshotsOpen(false)}
      />
    </div>
  );
}
