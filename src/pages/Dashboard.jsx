import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, TrendingDown, Wallet, DollarSign, PieChart,
  Plus, X, Search, Star, Activity, GripVertical,
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import AnimatedNumber from '../components/ui/AnimatedNumber';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useTrading } from '../context/TradingContext';
import assets from '../data/assets';
import { formatCurrency, formatPercent, formatVolume } from '../utils/formatters';
import {
  getTotalPortfolioValue, getTotalPnL, getTotalInvested,
  getGainersAndLosers,
} from '../utils/calculations';
import AnimatedPrice from '../components/ui/AnimatedPrice';
import usePrevious from '../hooks/usePrevious';
import { Skeleton, SkeletonCard, SkeletonWatchlist, SkeletonTable } from '../components/ui/Skeleton';
import NewsTicker from '../components/layout/NewsTicker';

/* ===== Sparkline generator ===== */
function generateSparkline(basePrice, points = 20) {
  const data = [];
  let p = basePrice;
  for (let i = 0; i < points; i++) {
    p = p * (1 + (Math.random() - 0.49) * 0.006);
    data.push({ v: parseFloat(p.toFixed(2)) });
  }
  return data;
}

/* ===== Filter helper ===== */
function filterAssetsByType(assetList, filter) {
  if (filter === 'all') return assetList;
  return assetList.filter((a) => a.type === filter);
}

/* ===== Stat Card ===== */
function StatCard({ icon: Icon, iconBg, label, value, prefix = '$', decimals = 2, colorClass = 'text-slate-900 dark:text-white' }) {
  return (
    <div className="glass-card rounded-2xl p-4 md:p-5 hover:border-accent/40 transition-all duration-200 hover-lift">
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-1.5 rounded-lg ${iconBg}`}><Icon className="w-4 h-4" /></div>
        <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">{label}</p>
      </div>
      <AnimatedNumber value={value} prefix={prefix} decimals={decimals} className={`text-xl md:text-2xl font-bold ${colorClass}`} />
    </div>
  );
}

/* ===== Search Dropdown ===== */
function WatchlistSearch({ onAdd, onClose, watchlist, assetFilter }) {
  const [query, setQuery] = useState('');
  const available = filterAssetsByType(assets, assetFilter);
  const filtered = available.filter(
    (a) =>
      !watchlist.includes(a.symbol) &&
      (a.symbol.toLowerCase().includes(query.toLowerCase()) ||
        a.name.toLowerCase().includes(query.toLowerCase()))
  );
  return (
    <div className="absolute top-full left-0 right-0 mt-2 glass-card rounded-2xl border border-slate-200 dark:border-surface-border shadow-2xl z-50 max-h-64 overflow-hidden">
      <div className="p-3 border-b border-slate-200 dark:border-surface-border flex items-center gap-2">
        <Search className="w-4 h-4 text-slate-400" />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search assets..." className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400" />
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"><X className="w-4 h-4 text-slate-400" /></button>
      </div>
      <div className="overflow-y-auto max-h-48">
        {filtered.length === 0 && <p className="text-sm text-slate-400 p-4 text-center">No assets found</p>}
        {filtered.map((a) => (
          <button key={a.symbol} onClick={() => { onAdd(a.symbol); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors btn-press">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[9px] font-bold" style={{ backgroundColor: a.color }}>{a.symbol.slice(0,2)}</div>
            <div className="text-left flex-1">
              <p className="text-sm font-medium text-slate-900 dark:text-white">{a.symbol}</p>
              <p className="text-[10px] text-slate-400">{a.name}</p>
            </div>
            <Plus className="w-4 h-4 text-accent" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ===== Main Dashboard ===== */
export default function Dashboard() {
  const { state, dispatch } = useTrading();
  const { prices, holdings, cash, watchlist, assetFilter } = state;
  const [searchOpen, setSearchOpen] = useState(false);
  const [sparklines, setSparklines] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const newSparklines = {};
    watchlist.forEach((sym) => {
      const p = prices[sym] ?? assets.find((a) => a.symbol === sym)?.price ?? 100;
      newSparklines[sym] = generateSparkline(p);
    });
    setSparklines(newSparklines);
  }, [watchlist, prices]);

  const totalValue = getTotalPortfolioValue(holdings, prices, cash);
  const totalPnL = getTotalPnL(holdings, prices);
  const totalInvested = getTotalInvested(holdings);

  // Filter assets by type for market overview
  const filteredAssets = useMemo(() => filterAssetsByType(assets, assetFilter), [assetFilter]);
  const { gainers, losers } = useMemo(() => getGainersAndLosers(filteredAssets, prices), [filteredAssets, prices]);

  // Watchlist: filter by type, show count
  const watchlistAssets = useMemo(() => {
    const all = watchlist.map((sym) => assets.find((a) => a.symbol === sym)).filter(Boolean);
    if (assetFilter === 'all') return all;
    return all.filter((a) => a.type === assetFilter);
  }, [watchlist, assetFilter]);

  const watchlistTotalCount = watchlist.length;
  const watchlistFilteredCount = watchlistAssets.length;

  // Drag and drop handler
  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(watchlist);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    dispatch({ type: 'REORDER_WATCHLIST', payload: items });
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-5 pb-32 md:pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1,2,3,4].map((i) => <SkeletonCard key={i} />)}
        </div>
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><SkeletonWatchlist rows={4} /></div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </div>
        <SkeletonTable rows={6} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-5 pb-32 md:pb-6 relative">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Wallet} iconBg="bg-accent/10 text-accent" label="Portfolio Value" value={totalValue} />
        <StatCard icon={totalPnL >= 0 ? TrendingUp : TrendingDown}
          iconBg={totalPnL >= 0 ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'}
          label="Today's P&L" value={totalPnL}
          colorClass={totalPnL >= 0 ? 'text-gain' : 'text-loss'}
          prefix={totalPnL >= 0 ? '+$' : '-$'}
        />
        <StatCard icon={DollarSign} iconBg="bg-emerald-500/10 text-emerald-500" label="Cash Balance" value={cash} />
        <StatCard icon={PieChart} iconBg="bg-violet-500/10 text-violet-500" label="Total Invested" value={totalInvested} />
      </div>

      {/* Market Marquee */}
      <div className="space-y-2">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Activity className="w-3.5 h-3.5" /> Market Overview
          {assetFilter !== 'all' && <span className="text-accent ml-1">({assetFilter}s only)</span>}
        </h3>
        <div className="marquee-container rounded-xl glass-card py-2.5 px-1">
          <div className="marquee-content marquee-fast gap-3">
            {[...gainers, ...gainers].map((g, i) => (
              <Link key={`g-${i}`} to={`/asset/${g.symbol}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gain/5 border border-gain/20 hover:border-gain/40 transition-all shrink-0 hover-lift">
                <div className="w-5 h-5 rounded flex items-center justify-center text-white text-[8px] font-bold" style={{ backgroundColor: g.color }}>{g.symbol.slice(0,2)}</div>
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{g.symbol}</span>
                <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{formatCurrency(g.currentPrice)}</span>
                <span className="text-[10px] font-semibold text-gain tabular-nums">{formatPercent(g.changePercent)}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="marquee-container rounded-xl glass-card py-2.5 px-1">
          <div className="marquee-content gap-3" style={{ animationDirection: 'reverse', animationDuration: '25s' }}>
            {[...losers, ...losers].map((l, i) => (
              <Link key={`l-${i}`} to={`/asset/${l.symbol}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-loss/5 border border-loss/20 hover:border-loss/40 transition-all shrink-0 hover-lift">
                <div className="w-5 h-5 rounded flex items-center justify-center text-white text-[8px] font-bold" style={{ backgroundColor: l.color }}>{l.symbol.slice(0,2)}</div>
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{l.symbol}</span>
                <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{formatCurrency(l.currentPrice)}</span>
                <span className="text-[10px] font-semibold text-loss tabular-nums">{formatPercent(l.changePercent)}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Watchlist with Drag & Drop */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3 relative">
            <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Star className="w-3.5 h-3.5" /> Watchlist
              {assetFilter !== 'all' && (
                <span className="text-accent ml-1">({watchlistFilteredCount}/{watchlistTotalCount})</span>
              )}
            </h3>
            <div className="relative">
              <button onClick={() => setSearchOpen(!searchOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-accent bg-accent/10 rounded-lg hover:bg-accent/20 transition-colors btn-press">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-full w-72 z-50">
                  <WatchlistSearch watchlist={watchlist} assetFilter={assetFilter}
                    onAdd={(sym) => dispatch({ type: 'ADD_TO_WATCHLIST', payload: { symbol: sym } })}
                    onClose={() => setSearchOpen(false)} />
                </div>
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            {watchlistAssets.length === 0 ? (
              <div className="p-8 text-center">
                <Star className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">
                  {assetFilter !== 'all' ? `No ${assetFilter} assets in watchlist` : 'Your watchlist is empty'}
                </p>
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="watchlist">
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps}
                      className="divide-y divide-slate-100 dark:divide-surface-border/50">
                      {watchlistAssets.map((asset, index) => {
                        const cp = prices[asset.symbol] ?? asset.price;
                        const ch = cp - asset.price;
                        const chp = (ch / asset.price) * 100;
                        const pos = ch >= 0;
                        const sparkData = sparklines[asset.symbol] || [];
                        // Find the original index in the full watchlist for dragging
                        const dragIndex = watchlist.indexOf(asset.symbol);

                        return (
                          <Draggable key={asset.symbol} draggableId={asset.symbol} index={dragIndex}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className={`flex items-center gap-2 px-4 py-3 transition-all duration-150 group ${
                                  snapshot.isDragging
                                    ? 'bg-accent/5 shadow-lg border border-accent/30 scale-[1.03] rounded-xl z-50'
                                    : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                                }`}
                              >
                                {/* Drag Handle */}
                                <div {...provided.dragHandleProps} className="cursor-grab active:cursor-grabbing p-1 rounded text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 shrink-0">
                                  <GripVertical className="w-4 h-4" />
                                </div>

                                <Link to={`/asset/${asset.symbol}`} className="flex items-center gap-3 flex-1 min-w-0">
                                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: asset.color }}>
                                    {asset.symbol.slice(0, 2)}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{asset.symbol}</p>
                                    <p className="text-[10px] text-slate-400 truncate">{asset.name}</p>
                                  </div>
                                </Link>
                                <div className="w-16 h-8 shrink-0">
                                  <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={sparkData}>
                                      <Line type="monotone" dataKey="v" stroke={pos ? '#22c55e' : '#ef4444'} strokeWidth={1.5} dot={false} />
                                    </LineChart>
                                  </ResponsiveContainer>
                                </div>
                                <div className="text-right shrink-0">
                                  <AnimatedPrice value={cp} className="text-sm font-bold text-slate-900 dark:text-white" />
                                  <p className={`text-[10px] font-medium tabular-nums ${pos ? 'text-gain' : 'text-loss'}`}>{formatPercent(chp)}</p>
                                </div>
                                <button onClick={() => dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: { symbol: asset.symbol } })}
                                  className="p-1 rounded-lg text-slate-300 hover:text-loss hover:bg-loss/10 opacity-0 group-hover:opacity-100 transition-all shrink-0">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>
        </div>

        {/* Gainers & Losers */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-4 hover:border-accent/40 transition-colors duration-200">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-gain" />
              <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Top Gainers</h4>
            </div>
            <div className="space-y-2">
              {gainers.map((g) => (
                <Link key={g.symbol} to={`/asset/${g.symbol}`} className="flex items-center justify-between py-1.5 hover:bg-slate-50 dark:hover:bg-white/5 px-2 -mx-2 rounded-lg transition-all duration-150 hover-lift">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-white text-[8px] font-bold" style={{ backgroundColor: g.color }}>{g.symbol.slice(0,2)}</div>
                    <span className="text-xs font-medium text-slate-900 dark:text-white">{g.symbol}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400 mr-2">{formatCurrency(g.currentPrice)}</span>
                    <span className="text-[10px] font-semibold text-gain tabular-nums">{formatPercent(g.changePercent)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4 hover:border-accent/40 transition-colors duration-200">
            <div className="flex items-center gap-2 mb-3">
              <TrendingDown className="w-4 h-4 text-loss" />
              <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Top Losers</h4>
            </div>
            <div className="space-y-2">
              {losers.map((l) => (
                <Link key={l.symbol} to={`/asset/${l.symbol}`} className="flex items-center justify-between py-1.5 hover:bg-slate-50 dark:hover:bg-white/5 px-2 -mx-2 rounded-lg transition-all duration-150 hover-lift">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded flex items-center justify-center text-white text-[8px] font-bold" style={{ backgroundColor: l.color }}>{l.symbol.slice(0,2)}</div>
                    <span className="text-xs font-medium text-slate-900 dark:text-white">{l.symbol}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400 mr-2">{formatCurrency(l.currentPrice)}</span>
                    <span className="text-[10px] font-semibold text-loss tabular-nums">{formatPercent(l.changePercent)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* All Assets Table (filtered) */}
      <div>
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          All Assets
          {assetFilter !== 'all' && <span className="text-accent">({filteredAssets.length} {assetFilter}s)</span>}
        </h3>
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-surface-border">
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Asset</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase">Price</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden sm:table-cell">Change</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden md:table-cell">Volume</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-400 uppercase hidden lg:table-cell">Mkt Cap</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map((asset) => {
                  const cp = prices[asset.symbol] ?? asset.price;
                  const ch = cp - asset.price;
                  const chp = (ch / asset.price) * 100;
                  const pos = ch >= 0;
                  return (
                    <tr key={asset.symbol} className="border-b border-slate-100 dark:border-surface-border/50 last:border-0 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all duration-150 hover-lift">
                      <td className="px-4 py-3">
                        <Link to={`/asset/${asset.symbol}`} className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[9px] font-bold shrink-0" style={{ backgroundColor: asset.color }}>{asset.symbol.slice(0,2)}</div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{asset.symbol}</p>
                            <p className="text-[10px] text-slate-400 truncate max-w-[100px]">{asset.name}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <AnimatedPrice value={cp} className="text-sm font-semibold text-slate-900 dark:text-white" />
                      </td>
                      <td className={`px-4 py-3 text-right text-sm font-medium tabular-nums hidden sm:table-cell ${pos ? 'text-gain' : 'text-loss'}`}>{formatPercent(chp)}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-400 tabular-nums hidden md:table-cell">{formatVolume(asset.volume)}</td>
                      <td className="px-4 py-3 text-right text-sm text-slate-400 tabular-nums hidden lg:table-cell">{formatVolume(asset.marketCap)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* News Ticker */}
      <NewsTicker />
    </div>
  );
}
