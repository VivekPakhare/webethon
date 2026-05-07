import { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon, User, Palette, SlidersHorizontal,
  Bell, AlertTriangle, RotateCcw, Sun, Moon, Check, Pencil, X,
  DollarSign, Bitcoin, Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { useTrading } from '../context/TradingContext';

/* ===== Toggle Component ===== */
function Toggle({ checked, onChange, label }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-700 dark:text-slate-300">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className="toggle-switch"
        data-checked={String(checked)}
        role="switch"
        aria-checked={checked}
      >
        <span className="toggle-knob" />
      </button>
    </div>
  );
}

/* ===== Confirmation Modal (Framer Motion) ===== */
function ConfirmModal({ open, onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          onClick={onCancel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-loss/10">
                <AlertTriangle className="w-6 h-6 text-loss" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Reset Portfolio?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              This will reset your cash to <strong className="text-slate-900 dark:text-white">$100,000</strong>,
              clear all holdings, orders, and watchlist. Your settings and theme preference will be preserved.
            </p>
            <div className="flex gap-3">
              <button onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-surface-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors btn-press">
                Cancel
              </button>
              <button onClick={onConfirm}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-loss hover:bg-red-600 text-white transition-colors btn-press">
                <RotateCcw className="w-4 h-4 inline mr-1.5" /> Reset Everything
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ===== Editable Field ===== */
function EditableField({ label, value, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => { setDraft(value); }, [value]);

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
    toast.success(`${label} updated`);
  };

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1">
        <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">{label}</p>
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            className="w-full bg-slate-100 dark:bg-white/5 border border-accent rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white outline-none"
          />
        ) : (
          <p className="text-sm font-medium text-slate-900 dark:text-white">{value || '—'}</p>
        )}
      </div>
      <div className="ml-3">
        {editing ? (
          <div className="flex gap-1">
            <button onClick={handleSave} className="p-1.5 rounded-lg bg-gain/10 text-gain hover:bg-gain/20 transition-colors">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => { setEditing(false); setDraft(value); }} className="p-1.5 rounded-lg bg-loss/10 text-loss hover:bg-loss/20 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button onClick={() => setEditing(true)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ===== Main Settings ===== */
export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { state, dispatch } = useTrading();
  const [showResetModal, setShowResetModal] = useState(false);

  // Profile state (localStorage)
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem('tradex-profile');
      return stored ? JSON.parse(stored) : { name: 'Trader', email: 'trader@tradex.io' };
    } catch { return { name: 'Trader', email: 'trader@tradex.io' }; }
  });

  // Preferences state (localStorage)
  const [prefs, setPrefs] = useState(() => {
    try {
      const stored = localStorage.getItem('tradex-prefs');
      return stored ? JSON.parse(stored) : {
        assetType: 'both',
        currency: 'USD',
        priceAlerts: true,
        tradeConfirmations: true,
        marketOpenClose: false,
      };
    } catch {
      return { assetType: 'both', currency: 'USD', priceAlerts: true, tradeConfirmations: true, marketOpenClose: false };
    }
  });

  // Persist profile
  const updateProfile = (key, value) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
    localStorage.setItem('tradex-profile', JSON.stringify(updated));
  };

  // Persist prefs
  const updatePref = (key, value) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    localStorage.setItem('tradex-prefs', JSON.stringify(updated));
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_PORTFOLIO' });
    setShowResetModal(false);
    toast.success('Portfolio reset to $100,000', {
      icon: '🔄',
      style: { background: '#0f172a', color: '#f1f5f9', border: '1px solid #6366f130' },
    });
  };

  const initials = profile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'TX';

  return (
    <div className="p-4 md:p-6 space-y-5 pb-24 md:pb-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-accent/10">
          <SettingsIcon className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-xs text-slate-400">Manage your account & preferences</p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-slate-400" />
          <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Profile</h2>
        </div>
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 divide-y divide-slate-100 dark:divide-surface-border/50">
            <EditableField label="Name" value={profile.name} onSave={(v) => updateProfile('name', v)} />
            <EditableField label="Email" value={profile.email} onSave={(v) => updateProfile('email', v)} />
          </div>
        </div>
      </div>

      {/* Theme */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-4 h-4 text-slate-400" />
          <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Appearance</h2>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon className="w-5 h-5 text-accent" /> : <Sun className="w-5 h-5 text-yellow-500" />}
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
              <p className="text-[10px] text-slate-400">Toggle between dark and light themes</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="toggle-switch"
            data-checked={String(theme === 'dark')}
            role="switch"
            aria-checked={theme === 'dark'}
          >
            <span className="toggle-knob" />
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Preferences</h2>
        </div>
        <div className="space-y-5">
          {/* Asset Type */}
          <div>
            <p className="text-xs text-slate-400 mb-2">Asset Types</p>
            <div className="flex gap-2">
              {[
                { val: 'stock', label: 'Stocks', icon: DollarSign },
                { val: 'crypto', label: 'Crypto', icon: Bitcoin },
                { val: 'both', label: 'Both', icon: Layers },
              ].map(({ val, label, icon: Icon }) => (
                <button key={val} onClick={() => updatePref('assetType', val)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition-all btn-press ${
                    prefs.assetType === val
                      ? 'bg-accent/10 border-accent/30 text-accent'
                      : 'border-slate-200 dark:border-surface-border text-slate-400 hover:border-accent/20'
                  }`}>
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Currency */}
          <div>
            <p className="text-xs text-slate-400 mb-2">Currency Display</p>
            <div className="flex gap-2">
              {['USD', 'INR', 'EUR'].map((c) => (
                <button key={c} onClick={() => updatePref('currency', c)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all btn-press ${
                    prefs.currency === c
                      ? 'bg-accent/10 border-accent/30 text-accent'
                      : 'border-slate-200 dark:border-surface-border text-slate-400 hover:border-accent/20'
                  }`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-slate-400" />
          <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Notifications</h2>
        </div>
        <div className="space-y-4">
          <Toggle label="Price Alerts" checked={prefs.priceAlerts} onChange={(v) => updatePref('priceAlerts', v)} />
          <Toggle label="Trade Confirmations" checked={prefs.tradeConfirmations} onChange={(v) => updatePref('tradeConfirmations', v)} />
          <Toggle label="Market Open / Close" checked={prefs.marketOpenClose} onChange={(v) => updatePref('marketOpenClose', v)} />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-card rounded-2xl p-5 border-loss/20">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-loss" />
          <h2 className="text-[11px] font-semibold text-loss uppercase tracking-wider">Danger Zone</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Reset Portfolio</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Clear all holdings, orders & reset cash to $100,000</p>
          </div>
          <button onClick={() => setShowResetModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-loss/10 border border-loss/20 hover:bg-loss/20 text-sm font-medium text-loss transition-all btn-press">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>

      {/* About */}
      <div className="glass-card rounded-2xl p-5">
        <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">About TradeX</p>
        <p className="text-xs text-slate-400 leading-relaxed">
          TradeX is a client-side stock & crypto trading simulator built for educational purposes.
          All prices are simulated using a random walk algorithm. No real money is involved.
        </p>
        <p className="text-xs text-slate-400 mt-2 tabular-nums">Version 1.0.0 • Built with React + Vite</p>
      </div>

      {/* Reset Modal */}
      <ConfirmModal
        open={showResetModal}
        onConfirm={handleReset}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
