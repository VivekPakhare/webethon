import { useState, useMemo, useEffect } from 'react';
import {
  ClipboardList, Search, ChevronLeft, ChevronRight,
  Filter, Calendar, ArrowUpDown,
} from 'lucide-react';
import { useTrading } from '../context/TradingContext';
import { formatCurrency } from '../utils/formatters';
import { SkeletonCard, SkeletonTable } from '../components/ui/Skeleton';

const ROWS_PER_PAGE = 15;

export default function Orders() {
  const { state } = useTrading();
  const { orders } = state;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);
  // Filters
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL' | 'BUY' | 'SELL'
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  // Filtered + sorted orders
  const filtered = useMemo(() => {
    let result = [...orders];

    // Type filter
    if (typeFilter !== 'ALL') {
      result = result.filter((o) => o.type === typeFilter);
    }

    // Symbol search
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toUpperCase();
      result = result.filter((o) => o.symbol.includes(q));
    }

    // Date range
    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      result = result.filter((o) => new Date(o.timestamp) >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter((o) => new Date(o.timestamp) <= to);
    }

    // Sort by date descending
    result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return result;
  }, [orders, typeFilter, searchQuery, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);

  // Reset page when filters change
  const setFilterAndReset = (setter) => (val) => { setter(val); setPage(1); };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-5 pb-24 md:pb-6">
        <SkeletonCard />
        <SkeletonTable rows={8} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-5 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-accent/10">
          <ClipboardList className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Order History</h1>
          <p className="text-xs text-slate-400">{orders.length} total orders</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Type Toggle */}
          <div className="flex bg-slate-100 dark:bg-white/5 rounded-lg p-0.5">
            {['ALL', 'BUY', 'SELL'].map((t) => (
              <button key={t} onClick={() => setFilterAndReset(setTypeFilter)(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  typeFilter === t
                    ? t === 'BUY' ? 'bg-gain text-white shadow-sm'
                      : t === 'SELL' ? 'bg-loss text-white shadow-sm'
                        : 'bg-white dark:bg-surface text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                }`}>
                {t}
              </button>
            ))}
          </div>

          {/* Symbol Search */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-surface-border rounded-lg flex-1 min-w-[150px] max-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => setFilterAndReset(setSearchQuery)(e.target.value)}
              placeholder="Search symbol..."
              className="bg-transparent text-xs text-slate-900 dark:text-white outline-none flex-1 placeholder:text-slate-400"
            />
          </div>

          {/* Date Range */}
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <input
              type="date" value={dateFrom}
              onChange={(e) => setFilterAndReset(setDateFrom)(e.target.value)}
              className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-surface-border rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
            />
            <span>to</span>
            <input
              type="date" value={dateTo}
              onChange={(e) => setFilterAndReset(setDateTo)(e.target.value)}
              className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-surface-border rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
            />
          </div>

          {/* Reset */}
          {(typeFilter !== 'ALL' || searchQuery || dateFrom || dateTo) && (
            <button
              onClick={() => { setTypeFilter('ALL'); setSearchQuery(''); setDateFrom(''); setDateTo(''); setPage(1); }}
              className="text-xs text-accent hover:underline ml-auto"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {paged.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <ClipboardList className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            {orders.length === 0 ? 'No orders yet' : 'No matching orders'}
          </h3>
          <p className="text-sm text-slate-400">
            {orders.length === 0
              ? 'Your trade history will appear here once you execute trades.'
              : 'Try adjusting your filters to find what you\'re looking for.'}
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-surface-border">
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase w-8">#</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">
                    <span className="flex items-center gap-1">Date & Time <ArrowUpDown className="w-3 h-3" /></span>
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Asset</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Type</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Qty</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden sm:table-cell">Price</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Total</th>
                  <th className="text-center px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden md:table-cell">Status</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((order, idx) => {
                  const globalIdx = (currentPage - 1) * ROWS_PER_PAGE + idx + 1;
                  return (
                    <tr key={order.id} className="border-b border-slate-100 dark:border-surface-border/50 last:border-0 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all duration-150 hover-lift">
                      <td className="px-4 py-3 text-xs text-slate-400 tabular-nums">{globalIdx}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-slate-900 dark:text-white tabular-nums">
                          {new Date(order.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                        <p className="text-[10px] text-slate-400 tabular-nums">
                          {new Date(order.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white">{order.symbol}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                          order.type === 'BUY' ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'
                        }`}>
                          {order.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-medium tabular-nums text-slate-900 dark:text-white">{order.qty}</td>
                      <td className="px-4 py-3 text-right text-sm tabular-nums text-slate-400 hidden sm:table-cell">{formatCurrency(order.price)}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums text-slate-900 dark:text-white">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-accent/10 text-accent">
                          {order.status || 'FILLED'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-surface-border">
              <p className="text-xs text-slate-400">
                Showing {(currentPage - 1) * ROWS_PER_PAGE + 1}–{Math.min(currentPage * ROWS_PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                  Math.max(0, currentPage - 3),
                  Math.min(totalPages, currentPage + 2)
                ).map((p) => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                      p === currentPage
                        ? 'bg-accent text-white'
                        : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}>
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
