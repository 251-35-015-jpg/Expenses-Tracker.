import type { Expense } from '../types/expense';
import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
  getPreviousMonthKey,
} from '../utils/format';

interface SummaryCardsProps {
  filteredExpenses: Expense[];
  allExpenses: Expense[];
  hasActiveFilters: boolean;
  selectedMonth: string;
}

export function SummaryCards({
  filteredExpenses,
  allExpenses,
  hasActiveFilters,
  selectedMonth,
}: SummaryCardsProps) {
  const filteredTotal = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  const overallTotal = allExpenses.reduce((sum, item) => sum + item.amount, 0);

  const transactionCount = filteredExpenses.length;
  const averageSpend = transactionCount > 0 ? filteredTotal / transactionCount : 0;

  const categoryTotals = filteredExpenses.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCategories[0];
  const topCategoryShare =
    topCategory && filteredTotal > 0 ? Math.round((topCategory[1] / filteredTotal) * 100) : 0;

  const currentMonth = getCurrentMonthKey();
  const previousMonth = getPreviousMonthKey();
  const targetMonth = selectedMonth !== 'all' ? selectedMonth : currentMonth;

  const monthExpenses = allExpenses.filter((item) => item.date.startsWith(targetMonth));
  const monthTotal = monthExpenses.reduce((sum, item) => sum + item.amount, 0);

  const prevMonthTotal = allExpenses
    .filter((item) => item.date.startsWith(previousMonth))
    .reduce((sum, item) => sum + item.amount, 0);

  const showMonthDelta =
    selectedMonth === 'all' && prevMonthTotal > 0 && monthTotal > 0;
  const deltaPercent = showMonthDelta
    ? Math.round(((monthTotal - prevMonthTotal) / prevMonthTotal) * 100)
    : 0;

  return (
    <section aria-label="Spending summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300">
        <p className="text-xs font-medium text-slate-500">
          {hasActiveFilters ? 'Filtered Spending' : 'Total Spending'}
        </p>
        <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-[28px]">
          {formatCurrency(filteredTotal)}
        </p>
        <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
          {hasActiveFilters ? (
            <>
              <span>Overall {formatCurrency(overallTotal)}</span>
              <span aria-hidden="true"> · </span>
              <span>{allExpenses.length} total</span>
            </>
          ) : (
            <span>Across all saved ledger entries</span>
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300">
        <p className="text-xs font-medium text-slate-500">Transactions</p>
        <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-[28px]">
          {transactionCount}
        </p>
        <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
          <span>Avg {formatCurrency(averageSpend)}</span>
          <span aria-hidden="true"> · </span>
          <span>Per entry</span>
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300">
        <p className="text-xs font-medium text-slate-500">Top Category</p>
        <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
          {topCategory ? topCategory[0] : '—'}
        </p>
        <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
          {topCategory ? (
            <>
              <span>{formatCurrency(topCategory[1])}</span>
              <span aria-hidden="true"> · </span>
              <span>{topCategoryShare}% of view</span>
            </>
          ) : (
            <span>No category data yet</span>
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xs font-medium text-slate-500">
            {selectedMonth !== 'all' ? 'Selected Month' : 'This Month'}
          </p>
          {showMonthDelta && (
            <span
              className={`font-mono text-xs font-medium tabular-nums ${
                deltaPercent > 0 ? 'text-amber-700' : 'text-teal-700'
              }`}
            >
              {deltaPercent > 0 ? `+${deltaPercent}%` : `${deltaPercent}%`} vs last mo
            </span>
          )}
        </div>
        <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-[28px]">
          {formatCurrency(monthTotal)}
        </p>
        <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
          <span>{formatMonthLabel(targetMonth)}</span>
          <span aria-hidden="true"> · </span>
          <span>
            {monthExpenses.length} {monthExpenses.length === 1 ? 'entry' : 'entries'}
          </span>
        </p>
      </div>
    </section>
  );
}
