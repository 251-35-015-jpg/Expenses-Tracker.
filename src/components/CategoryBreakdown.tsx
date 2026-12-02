import { EXPENSE_CATEGORIES, type CategorySummary, type Expense, type ExpenseCategory } from '../types/expense';
import { formatCurrency } from '../utils/format';

interface CategoryBreakdownProps {
  expenses: Expense[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CATEGORY_BAR_COLOR: Record<ExpenseCategory, string> = {
  Food: 'bg-teal-700',
  Transport: 'bg-sky-700',
  Shopping: 'bg-indigo-600',
  Utilities: 'bg-amber-600',
  Entertainment: 'bg-rose-600',
  Health: 'bg-emerald-600',
  Education: 'bg-slate-700',
  Other: 'bg-stone-500',
};

export function computeCategorySummaries(expenses: Expense[]): CategorySummary[] {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const map = new Map<ExpenseCategory, { total: number; count: number }>();

  for (const cat of EXPENSE_CATEGORIES) {
    map.set(cat, { total: 0, count: 0 });
  }

  for (const exp of expenses) {
    const entry = map.get(exp.category) ?? { total: 0, count: 0 };
    entry.total += exp.amount;
    entry.count += 1;
    map.set(exp.category, entry);
  }

  return Array.from(map.entries())
    .map(([category, stats]) => ({
      category,
      total: Math.round(stats.total * 100) / 100,
      count: stats.count,
      percentage: total > 0 ? Math.round((stats.total / total) * 1000) / 10 : 0,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.total - a.total);
}

export function CategoryBreakdown({
  expenses,
  selectedCategory,
  onSelectCategory,
}: CategoryBreakdownProps) {
  const summaries = computeCategorySummaries(expenses);
  const grandTotal = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section
      aria-labelledby="category-breakdown-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div>
          <h2 id="category-breakdown-heading" className="text-base font-semibold text-slate-900">
            Spending by Category
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Click a category to filter the ledger
          </p>
        </div>
        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
          >
            Show all
          </button>
        )}
      </div>

      {summaries.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No category spending recorded for the current view.
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {summaries.map((item) => {
            const isSelected = selectedCategory === item.category;
            const barWidth = grandTotal > 0 ? Math.max((item.total / grandTotal) * 100, 3) : 0;
            const barColor = isSelected ? 'bg-teal-700' : CATEGORY_BAR_COLOR[item.category];

            return (
              <button
                key={item.category}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelected ? 'all' : item.category)
                }
                aria-pressed={isSelected}
                className={`block w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-teal-700 bg-teal-50/50'
                    : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="font-medium text-slate-900 truncate">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-500 whitespace-nowrap">
                      · {item.count} {item.count === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 shrink-0 font-mono tabular-nums">
                    <span className="text-xs text-slate-500">{item.percentage.toFixed(1)}%</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
