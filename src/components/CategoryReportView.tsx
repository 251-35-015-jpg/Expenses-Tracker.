import { EXPENSE_CATEGORIES, type Expense, type ExpenseCategory } from '../types/expense';
import {
  formatCompactCurrency,
  formatCurrency,
  formatShortMonthLabel,
} from '../utils/format';

interface CategoryReportViewProps {
  expenses: Expense[];
  onFilterByCategory: (category: ExpenseCategory) => void;
  onFilterByMonth: (monthKey: string) => void;
}

export function CategoryReportView({
  expenses,
  onFilterByCategory,
  onFilterByMonth,
}: CategoryReportViewProps) {
  const grandTotal = expenses.reduce((sum, item) => sum + item.amount, 0);

  const categoryStats = EXPENSE_CATEGORIES.map((category) => {
    const items = expenses.filter((e) => e.category === category);
    const total = items.reduce((sum, e) => sum + e.amount, 0);
    const count = items.length;
    const avg = count > 0 ? total / count : 0;
    const share = grandTotal > 0 ? (total / grandTotal) * 100 : 0;
    return { category, total, count, avg, share };
  }).sort((a, b) => b.total - a.total);

  const monthMap = expenses.reduce<Record<string, { total: number; count: number }>>(
    (acc, item) => {
      const monthKey = item.date.slice(0, 7);
      if (!acc[monthKey]) {
        acc[monthKey] = { total: 0, count: 0 };
      }
      acc[monthKey].total += item.amount;
      acc[monthKey].count += 1;
      return acc;
    },
    {}
  );

  const monthlySeries = Object.entries(monthMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8)
    .map(([month, stats]) => ({
      month,
      label: formatShortMonthLabel(month),
      total: Math.round(stats.total * 100) / 100,
      count: stats.count,
    }));

  const maxMonthlyTotal = monthlySeries.reduce((max, m) => (m.total > max ? m.total : max), 0);

  return (
    <div className="space-y-6">
      {/* Monthly Spending Chart */}
      <section
        aria-labelledby="monthly-trend-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="monthly-trend-heading" className="text-base font-semibold text-slate-900">
              Monthly Spending Overview
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Click any month column to view that month&apos;s transactions
            </p>
          </div>
          <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
            Total {formatCurrency(grandTotal)}
          </p>
        </div>

        {monthlySeries.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            Record expenses to see your month-by-month spending chart.
          </p>
        ) : (
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>Peak: {formatCompactCurrency(maxMonthlyTotal)}</span>
              <span>Mid: {formatCompactCurrency(maxMonthlyTotal / 2)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {monthlySeries.map((item) => {
                const heightPct =
                  maxMonthlyTotal > 0 ? Math.max((item.total / maxMonthlyTotal) * 100, 8) : 8;
                return (
                  <button
                    key={item.month}
                    type="button"
                    onClick={() => onFilterByMonth(item.month)}
                    className="group flex flex-col items-center rounded-lg border border-slate-100 bg-slate-50/50 p-3 transition-colors hover:border-teal-700/40 hover:bg-white"
                  >
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {formatCompactCurrency(item.total)}
                    </span>
                    <div className="mt-3 flex h-36 w-full items-end justify-center rounded-md bg-white px-3 pt-3 border border-slate-100">
                      <div
                        className="w-full rounded-t bg-teal-700 transition-all duration-200 group-hover:bg-teal-800"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="mt-2.5 text-xs font-semibold text-slate-800">
                      {item.label}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {item.count} {item.count === 1 ? 'entry' : 'entries'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Complete Category Table */}
      <section
        aria-labelledby="category-report-table-heading"
        className="rounded-xl border border-slate-200/90 bg-white"
      >
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 id="category-report-table-heading" className="text-base font-semibold text-slate-900">
            Category Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Complete breakdown across all eight expense categories (click a category to filter ledger)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-600">
                <th scope="col" className="px-6 py-3">Category</th>
                <th scope="col" className="px-4 py-3 text-right">Transactions</th>
                <th scope="col" className="px-4 py-3 text-right">Average (৳)</th>
                <th scope="col" className="px-4 py-3">Share</th>
                <th scope="col" className="px-6 py-3 text-right">Total Spent (৳)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {categoryStats.map((row) => (
                <tr key={row.category} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3.5 font-medium text-slate-900">
                    <button
                      type="button"
                      onClick={() => onFilterByCategory(row.category)}
                      className="text-left hover:text-teal-800 hover:underline"
                    >
                      {row.category}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 tabular-nums">
                    {row.count}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 tabular-nums">
                    {formatCurrency(row.avg)}
                  </td>
                  <td className="px-4 py-3.5 min-w-[140px]">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-teal-700"
                          style={{ width: `${Math.min(row.share, 100)}%` }}
                        />
                      </div>
                      <span className="w-12 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {row.share.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(row.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
