import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Star, StarOff, TrendingUp, TrendingDown,
  BarChart3, Activity, ShoppingCart, ArrowDownUp, Bell, X,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, BarChart, Bar, Cell,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useTrading } from '../context/TradingContext';
import { useAlerts } from '../context/AlertContext';
import assets from '../data/assets';
import { formatCurrency, formatPercent, formatVolume } from '../utils/formatters';
import {
  getHoldingValue, getUnrealizedPnL,
} from '../utils/calculations';
import { generateHistoricalData } from '../utils/chartHelpers';
import AnimatedPrice from '../components/ui/AnimatedPrice';

const TIME_RANGES = ['1H', '1D', '1W', '1M', '3M', '1Y'];

/* ===== Custom Tooltip ===== */
function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-card rounded-xl p-3 border border-surface-border shadow-xl text-xs">
      <p className="text-slate-400 mb-1">{d.date} {d.timestamp}</p>
      <p className="text-base font-bold tabular-nums text-slate-900 dark:text-white">{formatCurrency(d.price)}</p>
      {d.open && (
        <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 text-slate-400">
          <span>O: <span className="text-slate-200 tabular-nums">{formatCurrency(d.open)}</span></span>
          <span>H: <span className="text-gain tabular-nums">{formatCurrency(d.high)}</span></span>
          <span>C: <span className="text-slate-200 tabular-nums">{formatCurrency(d.close)}</span></span>
          <span>L: <span className="text-loss tabular-nums">{formatCurrency(d.low)}</span></span>
        </div>
      )}
    </div>
  );
}

/* ===== Candlestick Bar ===== */
function CandlestickBar(props) {
  const { x, y, width, height, payload } = props;
  if (!payload) return null;
  const { open, close } = payload;
  const isGreen = close >= open;
  const color = isGreen ? '#22c55e' : '#ef4444';
  const barWidth = Math.max(width * 0.6, 3);
  const barX = x + (width - barWidth) / 2;

  return (
    <g>
      <line x1={x + width / 2} y1={y} x2={x + width / 2} y2={y + height} stroke={color} strokeWidth={1} />
      <rect x={barX} y={y + height * 0.2} width={barWidth} height={Math.max(height * 0.6, 2)} fill={color} rx={1} />
    </g>
  );
}

/* ===== Alert Modal ===== */
function AlertModal({ open, onClose, symbol, currentPrice }) {
  const { alertDispatch } = useAlerts();
  const [direction, setDirection] = useState('above');
  const [targetPrice, setTargetPrice] = useState('');

  useEffect(() => {
    if (open) {
      setTargetPrice(
        direction === 'above'
          ? (currentPrice * 1.02).toFixed(2)
          : (currentPrice * 0.98).toFixed(2)
      );
    }
  }, [open, direction, currentPrice]);

  const handleCreate = () => {
    const tp = parseFloat(targetPrice);
    if (!tp || tp <= 0) return;
    alertDispatch({
      type: 'ADD_ALERT',
      payload: { symbol, direction, targetPrice: tp },
    });
    toast.success(`Alert set: ${symbol} ${direction} $${tp.toFixed(2)}`, {
      icon: '🔔',
      style: { background: '#0f172a', color: '#f1f5f9', border: '1px solid #6366f130' },
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-overlay" onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="modal-content max-w-sm" onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-accent" /> Set Price Alert
              </h3>
              <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <p className="text-sm text-slate-400 mb-4">
              Alert when <strong className="text-slate-900 dark:text-white">{symbol}</strong> price goes:
            </p>

            {/* Direction Toggle */}
            <div className="flex gap-2 mb-4">
              <button onClick={() => setDirection('above')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all btn-press flex items-center justify-center gap-1.5 ${
                  direction === 'above' ? 'bg-gain text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-400'
                }`}>
                <TrendingUp className="w-4 h-4" /> Above ▲
              </button>
              <button onClick={() => setDirection('below')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all btn-press flex items-center justify-center gap-1.5 ${
                  direction === 'below' ? 'bg-loss text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-400'
                }`}>
                <TrendingDown className="w-4 h-4" /> Below ▼
              </button>
            </div>

            {/* Target Price */}
            <div className="mb-4">
              <label className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 block">Target Price ($)</label>
              <input
                type="number" min="0" step="0.01"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-surface-border rounded-xl text-sm font-medium tabular-nums text-slate-900 dark:text-white outline-none focus:border-accent transition-colors"
              />
              <p className="text-[10px] text-slate-400 mt-1">Current: {formatCurrency(currentPrice)}</p>
            </div>

            <button onClick={handleCreate}
              className="w-full py-3 rounded-xl text-sm font-bold bg-accent hover:bg-accent-hover text-white transition-all btn-press">
              🔔 Create Alert
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ===== Main Component ===== */
export default function AssetDetail() {
  const { symbol: rawSymbol } = useParams();
  const symbol = rawSymbol?.toUpperCase();
  const { state, dispatch } = useTrading();
  const { prices, holdings, watchlist, cash } = state;

  const asset = assets.find((a) => a.symbol === symbol);
  const currentPrice = prices[symbol] ?? asset?.price ?? 0;
  const holding = holdings[symbol];
  const isInWatchlist = watchlist.includes(symbol);

  // Chart state
  const [timeRange, setTimeRange] = useState('1D');
  const [chartType, setChartType] = useState('line');
  const [chartData, setChartData] = useState([]);
  const liveBuffer = useRef([]);

  // Trade state
  const [tradeTab, setTradeTab] = useState('BUY');
  const [qty, setQty] = useState('');
  const [error, setError] = useState('');
  const [alertOpen, setAlertOpen] = useState(false);

  // Generate historical data using new chartHelpers
  useEffect(() => {
    if (!asset) return;
    const data = generateHistoricalData(currentPrice, timeRange);
    setChartData(data);
    liveBuffer.current = data.slice(-60);
  }, [timeRange, asset?.symbol]);

  // Append live points every 2s
  useEffect(() => {
    if (!asset) return;
    const interval = setInterval(() => {
      const cp = prices[symbol] ?? currentPrice;
      const now = Date.now();
      const newPoint = {
        time: now,
        timestamp: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date(now).toLocaleDateString([], { month: 'short', day: 'numeric' }),
        price: parseFloat(cp.toFixed(2)),
        open: parseFloat((cp * (1 + (Math.random() - 0.5) * 0.002)).toFixed(2)),
        high: parseFloat((cp * (1 + Math.random() * 0.001)).toFixed(2)),
        low: parseFloat((cp * (1 - Math.random() * 0.001)).toFixed(2)),
        close: parseFloat(cp.toFixed(2)),
        volume: Math.floor(Math.random() * 500000 + 50000),
      };
      liveBuffer.current = [...liveBuffer.current.slice(-59), newPoint];
      setChartData((prev) => [...prev.slice(-59), newPoint]);
    }, 2000);
    return () => clearInterval(interval);
  }, [symbol, prices[symbol]]);

  // Trade calculations
  const qtyNum = parseFloat(qty) || 0;
  const estimatedTotal = qtyNum * currentPrice;
  const holdingQty = holding?.qty ?? 0;

  const handleTrade = useCallback(() => {
    setError('');
    if (qtyNum <= 0) { setError('Enter a valid quantity'); return; }

    if (tradeTab === 'BUY') {
      if (estimatedTotal > cash) { setError(`Insufficient cash. Available: ${formatCurrency(cash)}`); return; }
      dispatch({ type: 'BUY_ASSET', payload: { symbol, qty: qtyNum, price: currentPrice } });
      toast.success(`Bought ${qtyNum} ${symbol} @ ${formatCurrency(currentPrice)}`, {
        icon: '🟢',
        style: { background: '#0f172a', color: '#f1f5f9', border: '1px solid #22c55e30' },
      });
    } else {
      if (qtyNum > holdingQty) { setError(`Insufficient holdings. You own: ${holdingQty}`); return; }
      dispatch({ type: 'SELL_ASSET', payload: { symbol, qty: qtyNum, price: currentPrice } });
      toast.success(`Sold ${qtyNum} ${symbol} @ ${formatCurrency(currentPrice)}`, {
        icon: '🔴',
        style: { background: '#0f172a', color: '#f1f5f9', border: '1px solid #ef444430' },
      });
    }
    setQty('');
  }, [qtyNum, tradeTab, symbol, currentPrice, cash, holdingQty, dispatch, estimatedTotal]);

  if (!asset) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-lg font-medium text-slate-400">Asset not found</p>
        <Link to="/" className="mt-4 text-accent hover:underline text-sm">← Back to Dashboard</Link>
      </div>
    );
  }

  const change = currentPrice - asset.price;
  const changePercent = (change / asset.price) * 100;
  const isPositive = change >= 0;
  const holdingValue = getHoldingValue(symbol, holdings, prices);
  const pnl = getUnrealizedPnL(symbol, holdings, prices);
  const pnlPercent = holding ? ((currentPrice - holding.avgPrice) / holding.avgPrice) * 100 : 0;

  const minPrice = chartData.length ? Math.min(...chartData.map((d) => d.low || d.price)) * 0.999 : 0;
  const maxPrice = chartData.length ? Math.max(...chartData.map((d) => d.high || d.price)) * 1.001 : 0;

  return (
    <div className="p-4 md:p-6 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <Link to="/" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </Link>
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-base font-bold" style={{ backgroundColor: asset.color }}>
            {symbol.slice(0, 2)}
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">{asset.name}</h1>
            <p className="text-xs text-slate-400">{symbol} · {asset.type.toUpperCase()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch({ type: isInWatchlist ? 'REMOVE_FROM_WATCHLIST' : 'ADD_TO_WATCHLIST', payload: { symbol } })}
            className={`p-2 rounded-xl transition-all ${isInWatchlist ? 'text-yellow-400 bg-yellow-400/10' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'}`}
          >
            {isInWatchlist ? <Star className="w-5 h-5 fill-current" /> : <StarOff className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Price + Stats Bar */}
      <div className="flex flex-wrap items-end gap-4 mb-5">
        <AnimatedPrice value={currentPrice} className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white" />
        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-sm font-semibold ${isPositive ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'}`}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span className="tabular-nums">{formatPercent(changePercent)}</span>
        </div>
        <div className="flex gap-4 ml-auto text-xs text-slate-400 flex-wrap">
          <span>Vol: <strong className="text-slate-300 tabular-nums">{formatVolume(asset.volume)}</strong></span>
          <span>MCap: <strong className="text-slate-300 tabular-nums">{formatVolume(asset.marketCap)}</strong></span>
          <span>52H: <strong className="text-gain tabular-nums">{formatCurrency(asset.high52w)}</strong></span>
          <span>52L: <strong className="text-loss tabular-nums">{formatCurrency(asset.low52w)}</strong></span>
        </div>
      </div>

      {/* Chart + Trade Panel */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Chart Area */}
        <div className="flex-1 lg:w-4/5">
          <div className="glass-card rounded-2xl p-4">
            {/* Chart controls */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex gap-1">
                {TIME_RANGES.map((r) => (
                  <button key={r} onClick={() => setTimeRange(r)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all btn-press ${
                      timeRange === r
                        ? 'bg-accent text-white border-b-2 border-accent font-semibold'
                        : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >{r}</button>
                ))}
              </div>
              <div className="flex gap-1 bg-slate-100 dark:bg-white/5 rounded-lg p-0.5">
                <button onClick={() => setChartType('line')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${
                    chartType === 'line' ? 'bg-white dark:bg-surface text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'
                  }`}>
                  <Activity className="w-3.5 h-3.5" /> Line
                </button>
                <button onClick={() => setChartType('candle')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${
                    chartType === 'candle' ? 'bg-white dark:bg-surface text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'
                  }`}>
                  <BarChart3 className="w-3.5 h-3.5" /> Candle
                </button>
              </div>
            </div>

            {/* Chart */}
            <div className="h-[350px] md:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'line' ? (
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={isPositive ? '#22c55e' : '#ef4444'} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={isPositive ? '#22c55e' : '#ef4444'} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                    <XAxis dataKey="timestamp" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis domain={[minPrice, maxPrice]} tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v)} width={80} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="price" stroke={isPositive ? '#22c55e' : '#ef4444'} strokeWidth={2} fill="url(#priceGradient)" isAnimationActive animationDuration={500} />
                  </AreaChart>
                ) : (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.3} />
                    <XAxis dataKey="timestamp" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis domain={[minPrice, maxPrice]} tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} tickFormatter={(v) => formatCurrency(v)} width={80} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="high" shape={<CandlestickBar />} isAnimationActive animationDuration={500}>
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={entry.close >= entry.open ? '#22c55e' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Position Info */}
          {holding && (
            <div className="glass-card rounded-2xl p-4 mt-4 hover-lift">
              <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Your Position</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-[10px] text-slate-400 mb-0.5">Shares</p>
                  <p className="text-base font-bold tabular-nums text-slate-900 dark:text-white">{holding.qty}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 mb-0.5">Avg Cost</p>
                  <p className="text-base font-bold tabular-nums text-slate-900 dark:text-white">{formatCurrency(holding.avgPrice)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 mb-0.5">Market Value</p>
                  <AnimatedPrice value={holdingValue} className="text-base font-bold text-slate-900 dark:text-white" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 mb-0.5">P&L</p>
                  <p className={`text-base font-bold tabular-nums ${pnl >= 0 ? 'text-gain' : 'text-loss'}`}>
                    {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)} ({formatPercent(pnlPercent)})
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Buy/Sell Panel */}
        <div className="lg:w-1/5 min-w-[260px]">
          <div className="glass-card rounded-2xl overflow-hidden sticky top-20">
            {/* Tabs */}
            <div className="flex">
              <button onClick={() => { setTradeTab('BUY'); setError(''); }}
                className={`flex-1 py-3 text-sm font-semibold transition-all ${
                  tradeTab === 'BUY' ? 'bg-gain text-white' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}>
                <ShoppingCart className="w-4 h-4 inline mr-1.5" />BUY
              </button>
              <button onClick={() => { setTradeTab('SELL'); setError(''); }}
                className={`flex-1 py-3 text-sm font-semibold transition-all ${
                  tradeTab === 'SELL' ? 'bg-loss text-white' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}>
                <ArrowDownUp className="w-4 h-4 inline mr-1.5" />SELL
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Market Price */}
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Market Price</p>
                <AnimatedPrice value={currentPrice} className="text-xl font-bold text-slate-900 dark:text-white block" />
              </div>

              {/* Quantity */}
              <div>
                <label className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 block">Quantity</label>
                <input
                  type="number" min="0" step="1"
                  value={qty}
                  onChange={(e) => { setQty(e.target.value); setError(''); }}
                  placeholder="0"
                  className="w-full px-3 py-2.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-surface-border rounded-xl text-sm font-medium tabular-nums text-slate-900 dark:text-white outline-none focus:border-accent transition-colors placeholder:text-slate-400"
                />
                <div className="flex gap-1.5 mt-2">
                  {[1, 5, 10, 25].map((n) => (
                    <button key={n} onClick={() => setQty(String(n))}
                      className="flex-1 py-1 text-[10px] font-medium bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-lg hover:bg-accent/10 hover:text-accent transition-colors btn-press">
                      {n}
                    </button>
                  ))}
                  {tradeTab === 'SELL' && holdingQty > 0 && (
                    <button onClick={() => setQty(String(holdingQty))}
                      className="flex-1 py-1 text-[10px] font-medium bg-loss/10 text-loss rounded-lg hover:bg-loss/20 transition-colors btn-press">
                      ALL
                    </button>
                  )}
                </div>
              </div>

              {/* Estimated Total */}
              <div className="bg-slate-50 dark:bg-white/[0.03] rounded-xl p-3 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Est. Total</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{formatCurrency(estimatedTotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{tradeTab === 'BUY' ? 'Available Cash' : 'You Own'}</span>
                  <span className="font-medium tabular-nums text-slate-400">
                    {tradeTab === 'BUY' ? formatCurrency(cash) : `${holdingQty} shares`}
                  </span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <p className="text-xs text-loss bg-loss/10 px-3 py-2 rounded-lg">{error}</p>
              )}

              {/* Trade Button */}
              <button onClick={handleTrade}
                className={`w-full py-3 rounded-xl text-sm font-bold text-white transition-all btn-press ${
                  tradeTab === 'BUY'
                    ? 'bg-gain hover:bg-green-600 active:scale-95'
                    : 'bg-loss hover:bg-red-600 active:scale-95'
                }`}>
                {tradeTab === 'BUY' ? `Buy ${symbol}` : `Sell ${symbol}`}
              </button>

              {/* Set Alert Button */}
              <button onClick={() => setAlertOpen(true)}
                className="w-full py-2.5 rounded-xl text-xs font-medium text-accent bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-all btn-press flex items-center justify-center gap-1.5">
                <Bell className="w-3.5 h-3.5" /> Set Price Alert
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Modal */}
      <AlertModal
        open={alertOpen}
        onClose={() => setAlertOpen(false)}
        symbol={symbol}
        currentPrice={currentPrice}
      />
    </div>
  );
}
