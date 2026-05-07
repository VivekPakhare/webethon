import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useTrading } from './TradingContext';

const AlertContext = createContext(null);

// ===== State =====
const defaultAlertState = {
  alerts: [],
};

function loadAlerts() {
  try {
    const stored = localStorage.getItem('tradex-alerts');
    return stored ? JSON.parse(stored) : defaultAlertState;
  } catch {
    return defaultAlertState;
  }
}

function persistAlerts(state) {
  try {
    localStorage.setItem('tradex-alerts', JSON.stringify(state));
  } catch { /* silent */ }
}

// ===== Reducer =====
function alertReducer(state, action) {
  switch (action.type) {
    case 'ADD_ALERT': {
      const { symbol, direction, targetPrice } = action.payload;
      const alert = {
        id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        symbol,
        direction, // 'above' | 'below'
        targetPrice,
        active: true,
        triggered: false,
        createdAt: new Date().toISOString(),
      };
      return { ...state, alerts: [alert, ...state.alerts] };
    }

    case 'TRIGGER_ALERT': {
      const { id } = action.payload;
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === id ? { ...a, triggered: true, active: false, triggeredAt: new Date().toISOString() } : a
        ),
      };
    }

    case 'TOGGLE_ALERT': {
      const { id } = action.payload;
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === id ? { ...a, active: !a.active } : a
        ),
      };
    }

    case 'DELETE_ALERT': {
      const { id } = action.payload;
      return {
        ...state,
        alerts: state.alerts.filter((a) => a.id !== id),
      };
    }

    case 'CLEAR_TRIGGERED': {
      return {
        ...state,
        alerts: state.alerts.filter((a) => !a.triggered),
      };
    }

    default:
      return state;
  }
}

// ===== Provider =====
export function AlertProvider({ children }) {
  const [state, dispatch] = useReducer(alertReducer, null, loadAlerts);
  const { state: tradingState } = useTrading();
  const prevPricesRef = useRef({});

  // Persist on change
  useEffect(() => {
    persistAlerts(state);
  }, [state]);

  // Watch prices and trigger alerts
  useEffect(() => {
    const { prices } = tradingState;
    const prev = prevPricesRef.current;

    state.alerts.forEach((alert) => {
      if (!alert.active || alert.triggered) return;

      const currentPrice = prices[alert.symbol];
      if (currentPrice === undefined) return;

      let shouldTrigger = false;
      if (alert.direction === 'above' && currentPrice >= alert.targetPrice) {
        shouldTrigger = true;
      } else if (alert.direction === 'below' && currentPrice <= alert.targetPrice) {
        shouldTrigger = true;
      }

      if (shouldTrigger) {
        dispatch({ type: 'TRIGGER_ALERT', payload: { id: alert.id } });

        // Toast notification
        toast(`${alert.symbol} hit your $${alert.targetPrice.toFixed(2)} target!`, {
          icon: '🔔',
          duration: 5000,
          style: {
            background: '#0f172a',
            color: '#f1f5f9',
            border: '1px solid #6366f130',
          },
        });

        // Browser notification
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification(`TradeX Alert: ${alert.symbol}`, {
            body: `${alert.symbol} ${alert.direction === 'above' ? 'rose above' : 'dropped below'} $${alert.targetPrice.toFixed(2)}`,
            icon: '/favicon.ico',
          });
        }
      }
    });

    prevPricesRef.current = { ...prices };
  }, [tradingState.prices, state.alerts]);

  // Request notification permission on mount
  useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const activeCount = state.alerts.filter((a) => a.active && !a.triggered).length;

  return (
    <AlertContext.Provider value={{ alertState: state, alertDispatch: dispatch, activeAlertCount: activeCount }}>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlerts() {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlerts must be used within AlertProvider');
  return context;
}

export default AlertContext;
