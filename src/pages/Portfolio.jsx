import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, TrendingUp, TrendingDown, DollarSign, Percent,
  BarChart3, PieChart as PieIcon,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from 'recharts';
import AnimatedNumber from '../components/ui/AnimatedNumber';
import { useTrading } from '../context/TradingContext';
import assets from '../data/assets';
import { formatCurrency, formatPercent } from '../utils/formatters';
import {
  getHoldingValue, getTotalPortfolioValue, getUnrealizedPnL,
  getTotalPnL, getTotalInvested, getPortfolioReturnPercent,
  getAllocationData,
} from '../utils/calculations';
import AnimatedPrice from '../components/ui/AnimatedPrice';
import { SkeletonCard, SkeletonTable } from '../components/ui/Skeleton';

/* ===== Custom Pie Tooltip ===== */
function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-card rounded-xl p-3 border border-surface-border shadow-xl text-xs">
      <p className="font-semibold text-slate-900 dark:text-white">{d.symbol} — {d.name}</p>
      <p className="tabular-nums text-slate-400 mt-1">Value: <strong className="text-slate-200">{formatCurrency(d.value)}</strong></p>
      <p className="tabular-nums text-slate-400">Allocation: <strong className="text-accent">{d.percent.toFixed(1)}%</strong></p>
    </div>
  );
}

/* ===== Custom Legend ===== */
function CustomLegend({ payload }) {
  return (
    <div className="flex flex-col gap-2 pl-4">
      {payload?.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-xs text-slate-400">{entry.payload.symbol}</span>
          <span className="text-xs font-medium tabular-nums text-slate-300 ml-auto">{entry.payload.percent.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

export default function Portfolio() {
  const { state } = useTrading();
  const { holdings, prices, cash } = state;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const totalValue = getTotalPortfolioValue(holdings, prices, cash);
  const totalInvested = getTotalInvested(holdings);
  const totalPnL = getTotalPnL(holdings, prices);
  const returnPct = getPortfolioReturnPercent(holdings, prices);
  const allocation = useMemo(() => getAllocationData(holdings, prices), [holdings, prices]);
  const holdingSymbols = Object.keys(holdings);

  const totalHoldingsValue = holdingSymbols.reduce(
    (sum, sym) => sum + getHoldingValue(sym, holdings, prices), 0
  );

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-5 pb-24 md:pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1,2,3,4].map((i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonTable rows={5} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-5 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-accent/10">
          <Briefcase className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Portfolio</h1>
          <p className="text-xs text-slate-400">Your holdings & performance overview</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-2xl p-4 hover:border-accent/40 transition-colors duration-200 hover-lift">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-accent/10"><Briefcase className="w-3.5 h-3.5 text-accent" /></div>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Total Value</p>
          </div>
          <AnimatedNumber value={totalValue} prefix="$" decimals={2} className="text-xl font-bold text-slate-900 dark:text-white" />
        </div>
        <div className="glass-card rounded-2xl p-4 hover:border-accent/40 transition-colors duration-200 hover-lift">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-violet-500/10"><DollarSign className="w-3.5 h-3.5 text-violet-500" /></div>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Total Invested</p>
          </div>
          <AnimatedNumber value={totalInvested} prefix="$" decimals={2} className="text-xl font-bold text-slate-900 dark:text-white" />
        </div>
        <div className="glass-card rounded-2xl p-4 hover:border-accent/40 transition-colors duration-200 hover-lift">
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-1.5 rounded-lg ${totalPnL >= 0 ? 'bg-gain/10' : 'bg-loss/10'}`}>
              {totalPnL >= 0 ? <TrendingUp className="w-3.5 h-3.5 text-gain" /> : <TrendingDown className="w-3.5 h-3.5 text-loss" />}
            </div>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Unrealized P&L</p>
          </div>
          <AnimatedNumber value={totalPnL} prefix={totalPnL >= 0 ? '+$' : '-$'} decimals={2} className={`text-xl font-bold ${totalPnL >= 0 ? 'text-gain' : 'text-loss'}`} />
        </div>
        <div className="glass-card rounded-2xl p-4 hover:border-accent/40 transition-colors duration-200 hover-lift">
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-1.5 rounded-lg ${returnPct >= 0 ? 'bg-gain/10' : 'bg-loss/10'}`}>
              <Percent className={`w-3.5 h-3.5 ${returnPct >= 0 ? 'text-gain' : 'text-loss'}`} />
            </div>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">% Return</p>
          </div>
          <p className={`text-xl font-bold tabular-nums ${returnPct >= 0 ? 'text-gain' : 'text-loss'}`}>
            {formatPercent(returnPct)}
          </p>
        </div>
      </div>

      {/* Empty State */}
      {holdingSymbols.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
            <BarChart3 className="w-10 h-10 text-accent/40" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No holdings yet</h3>
          <p className="text-sm text-slate-400 mb-5">Start trading from the Dashboard to build your portfolio.</p>
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-xl transition-colors btn-press">
            <TrendingUp className="w-4 h-4" /> Start Trading
          </Link>
        </div>
      ) : (
        <>
          {/* Holdings Table */}
          <div>
            <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <BarChart3 className="w-3.5 h-3.5" /> Holdings
            </h3>
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-surface-border">
                      <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Asset</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Qty</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden sm:table-cell">Avg Buy</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden sm:table-cell">Current</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Value</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden md:table-cell">P&L ($)</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden md:table-cell">P&L (%)</th>
                      <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden lg:table-cell">Alloc %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdingSymbols.map((sym) => {
                      const a = assets.find((x) => x.symbol === sym);
                      const h = holdings[sym];
                      const cp = prices[sym] ?? 0;
                      const val = getHoldingValue(sym, holdings, prices);
                      const pnl = getUnrealizedPnL(sym, holdings, prices);
                      const pnlPct = h.avgPrice > 0 ? ((cp - h.avgPrice) / h.avgPrice) * 100 : 0;
                      const allocPct = totalHoldingsValue > 0 ? (val / totalHoldingsValue) * 100 : 0;
                      const pos = pnl >= 0;

                      return (
                        <tr key={sym} className="border-b border-slate-100 dark:border-surface-border/50 last:border-0 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all duration-150 hover-lift">
                          <td className="px-4 py-3">
                            <Link to={`/asset/${sym}`} className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[9px] font-bold shrink-0" style={{ backgroundColor: a?.color || '#6366f1' }}>
                                {sym.slice(0, 2)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{sym}</p>
                                <p className="text-[10px] text-slate-400 truncate max-w-[80px]">{a?.name || sym}</p>
                              </div>
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-medium tabular-nums text-slate-900 dark:text-white">{h.qty}</td>
                          <td className="px-4 py-3 text-right text-sm tabular-nums text-slate-400 hidden sm:table-cell">{formatCurrency(h.avgPrice)}</td>
                          <td className="px-4 py-3 text-right hidden sm:table-cell"><AnimatedPrice value={cp} className="text-sm text-slate-900 dark:text-white" /></td>
                          <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums text-slate-900 dark:text-white">{formatCurrency(val)}</td>
                          <td className={`px-4 py-3 text-right text-sm font-semibold tabular-nums hidden md:table-cell ${pos ? 'text-gain' : 'text-loss'}`}>
                            {pos ? '+' : ''}{formatCurrency(pnl)}
                          </td>
                          <td className={`px-4 py-3 text-right text-sm font-medium tabular-nums hidden md:table-cell ${pos ? 'text-gain' : 'text-loss'}`}>
                            {formatPercent(pnlPct)}
                          </td>
                          <td className="px-4 py-3 text-right hidden lg:table-cell">
                            <div className="flex items-center justify-end gap-2">
                              <span className="text-xs tabular-nums text-slate-400">{allocPct.toFixed(1)}%</span>
                              <div className="w-16 h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${allocPct}%`, backgroundColor: a?.color || '#6366f1' }} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pie Chart */}
          {allocation.length > 0 && (
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <PieIcon className="w-3.5 h-3.5" /> Allocation
              </h3>
              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="w-full md:w-2/3 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={allocation}
                        cx="50%" cy="50%"
                        innerRadius={70} outerRadius={120}
                        paddingAngle={2}
                        dataKey="value"
                        nameKey="symbol"
                        stroke="none"
                      >
                        {allocation.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<PieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/3">
                  <div className="space-y-2.5">
                    {allocation.map((entry) => (
                      <div key={entry.symbol} className="flex items-center gap-2.5">
                        <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
                        <span className="text-xs font-medium text-slate-900 dark:text-white">{entry.symbol}</span>
                        <span className="text-[10px] text-slate-400 truncate flex-1">{entry.name}</span>
                        <span className="text-xs font-semibold tabular-nums text-slate-400">{entry.percent.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
