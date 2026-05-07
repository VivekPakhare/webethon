import { useLocation, Link } from 'react-router-dom';
import { Sun, Moon, Bell, Search, DollarSign, Bitcoin, Layers } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useTrading } from '../../context/TradingContext';
import { useAlerts } from '../../context/AlertContext';

const pageTitles = {
  '/': 'Dashboard',
  '/portfolio': 'Portfolio',
  '/orders': 'Order History',
  '/settings': 'Settings',
  '/alerts': 'Price Alerts',
};

const filterOptions = [
  { val: 'stock', label: 'Stocks', icon: DollarSign },
  { val: 'all', label: 'Both', icon: Layers },
  { val: 'crypto', label: 'Crypto', icon: Bitcoin },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { state, dispatch } = useTrading();
  const { activeAlertCount } = useAlerts();
  const location = useLocation();

  let title = pageTitles[location.pathname] || '';
  if (location.pathname.startsWith('/asset/')) {
    const symbol = location.pathname.split('/').pop();
    title = symbol?.toUpperCase() || 'Asset Detail';
  }

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-surface-dark/80 border-b border-slate-200 dark:border-surface-border">
      <div className="flex items-center justify-between px-4 md:px-6 h-16">
        {/* Page Title */}
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
        </div>

        {/* Center: Asset Filter Segmented Control */}
        <div className="hidden md:flex items-center bg-slate-100 dark:bg-white/5 rounded-lg p-0.5">
          {filterOptions.map(({ val, label, icon: Icon }) => (
            <button
              key={val}
              onClick={() => dispatch({ type: 'SET_FILTER', payload: val })}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all btn-press ${
                state.assetFilter === val
                  ? 'bg-white dark:bg-surface text-accent shadow-sm'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Search (desktop) */}
          <button
            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-surface-border text-slate-400 text-sm hover:border-accent/50 transition-all duration-200 min-w-[200px]"
            aria-label="Search assets"
          >
            <Search className="w-4 h-4" />
            <span>Search assets...</span>
            <kbd className="ml-auto text-[10px] font-medium bg-slate-200 dark:bg-white/10 px-1.5 py-0.5 rounded">⌘K</kbd>
          </button>

          {/* Alert Bell with badge */}
          <Link
            to="/alerts"
            className="relative p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200"
            aria-label="Price Alerts"
          >
            <Bell className="w-5 h-5" />
            {activeAlertCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 flex items-center justify-center bg-loss text-white text-[9px] font-bold rounded-full px-1 tabular-nums">
                {activeAlertCount}
              </span>
            )}
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center text-white text-xs font-bold ml-1">
            TX
          </div>
        </div>
      </div>
    </header>
  );
}
