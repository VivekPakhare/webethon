import { useState } from 'react';
import {
  Bell, Trash2, ToggleLeft, ToggleRight, Zap,
  TrendingUp, TrendingDown, AlertTriangle, X,
} from 'lucide-react';
import { useAlerts } from '../context/AlertContext';
import { useTrading } from '../context/TradingContext';
import assets from '../data/assets';
import { formatCurrency } from '../utils/formatters';

export default function Alerts() {
  const { alertState, alertDispatch } = useAlerts();
  const { state: tradingState } = useTrading();
  const { alerts } = alertState;
  const [tab, setTab] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'TRIGGERED'

  const filtered = alerts.filter((a) => {
    if (tab === 'ACTIVE') return a.active && !a.triggered;
    if (tab === 'TRIGGERED') return a.triggered;
    return true;
  });

  const activeCount = alerts.filter((a) => a.active && !a.triggered).length;
  const triggeredCount = alerts.filter((a) => a.triggered).length;

  return (
    <div className="p-4 md:p-6 space-y-5 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent/10">
            <Bell className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Price Alerts</h1>
            <p className="text-xs text-slate-400">{activeCount} active · {triggeredCount} triggered</p>
          </div>
        </div>
        {triggeredCount > 0 && (
          <button
            onClick={() => alertDispatch({ type: 'CLEAR_TRIGGERED' })}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-loss bg-loss/10 rounded-lg hover:bg-loss/20 transition-colors btn-press"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear triggered
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-white/5 rounded-lg p-0.5 w-fit">
        {['ALL', 'ACTIVE', 'TRIGGERED'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
              tab === t
                ? 'bg-white dark:bg-surface text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}>
            {t} {t === 'ACTIVE' && activeCount > 0 ? `(${activeCount})` : t === 'TRIGGERED' && triggeredCount > 0 ? `(${triggeredCount})` : ''}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            {alerts.length === 0 ? 'No alerts set' : 'No matching alerts'}
          </h3>
          <p className="text-sm text-slate-400">
            {alerts.length === 0
              ? 'Set price alerts from any asset detail page.'
              : 'Try switching the filter tab.'}
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-surface-border/50">
          {filtered.map((alert) => {
            const a = assets.find((x) => x.symbol === alert.symbol);
            const currentPrice = tradingState.prices[alert.symbol] ?? 0;
            const isAbove = alert.direction === 'above';

            return (
              <div key={alert.id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all duration-150 hover-lift">
                {/* Asset icon */}
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                  style={{ backgroundColor: a?.color || '#6366f1' }}>
                  {alert.symbol.slice(0, 2)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{alert.symbol}</p>
                    <span className={`inline-flex items-center gap-0.5 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      isAbove ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'
                    }`}>
                      {isAbove ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {alert.direction}
                    </span>
                    {alert.triggered && (
                      <span className="text-[10px] font-bold text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded uppercase">
                        ⚡ Triggered
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Target: <strong className="text-slate-300 tabular-nums">{formatCurrency(alert.targetPrice)}</strong>
                    <span className="mx-1.5">·</span>
                    Current: <strong className="text-slate-300 tabular-nums">{formatCurrency(currentPrice)}</strong>
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {!alert.triggered && (
                    <button
                      onClick={() => alertDispatch({ type: 'TOGGLE_ALERT', payload: { id: alert.id } })}
                      className={`p-1.5 rounded-lg transition-colors ${
                        alert.active ? 'text-gain hover:bg-gain/10' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                      title={alert.active ? 'Deactivate' : 'Activate'}
                    >
                      {alert.active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                  )}
                  <button
                    onClick={() => alertDispatch({ type: 'DELETE_ALERT', payload: { id: alert.id } })}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-loss hover:bg-loss/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
