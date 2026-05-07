import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, ClipboardList, Settings,
  TrendingUp, Zap, Bell,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useTrading } from '../../context/TradingContext';
import { formatCurrency } from '../../utils/formatters';
import { getTotalPortfolioValue } from '../../utils/calculations';
import AnimatedPrice from '../ui/AnimatedPrice';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/portfolio', label: 'Portfolio', icon: Briefcase },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/orders', label: 'Orders', icon: ClipboardList },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { theme } = useTheme();
  const { state } = useTrading();
  const totalValue = getTotalPortfolioValue(state.holdings, state.prices, state.cash);

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 border-r border-slate-200 dark:border-surface-border bg-white dark:bg-surface-dark">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-200 dark:border-surface-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight gradient-text">TradeX</h1>
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Simulator</p>
        </div>
      </div>

      {/* Portfolio Summary */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-surface-border">
        <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">Portfolio Value</p>
        <AnimatedPrice
          value={totalValue}
          className="text-xl font-bold text-slate-900 dark:text-white block"
        />
        <div className="flex items-center gap-1.5 mt-1">
          <TrendingUp className="w-3.5 h-3.5 text-gain" />
          <AnimatedPrice
            value={state.cash}
            className="text-xs font-medium text-gain"
            formatter={(v) => `${formatCurrency(v)} cash`}
          />
        </div>
      </div>

      {/* Navigation — active border slide-in */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-accent/10 text-accent dark:bg-accent/15 sidebar-link-active'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-200 dark:border-surface-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-gain animate-pulse" />
          <span className="text-xs text-slate-400">Market Simulation Active</span>
        </div>
      </div>
    </aside>
  );
}
