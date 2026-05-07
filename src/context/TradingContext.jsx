import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import assets from '../data/assets';

const TradingContext = createContext(null);

// ===== Initial State =====
const initialPrices = {};
assets.forEach((asset) => {
  initialPrices[asset.symbol] = asset.price;
});

const defaultState = {
  cash: 100_000,
  holdings: {},
  orders: [],
  watchlist: ['AAPL', 'BTC', 'TSLA', 'ETH'],
  prices: initialPrices,
  assetFilter: 'all',
};

function loadState() {
  try {
    const stored = localStorage.getItem('tradex-state');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge stored prices with any new assets that might have been added
      const mergedPrices = { ...initialPrices, ...parsed.prices };
      return { ...defaultState, ...parsed, prices: mergedPrices };
    }
  } catch (error) {
    console.warn('Failed to load state from localStorage:', error);
  }
  return defaultState;
}

function persistState(state) {
  try {
    localStorage.setItem('tradex-state', JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to persist state to localStorage:', error);
  }
}

// ===== Reducer =====
function tradingReducer(state, action) {
  switch (action.type) {
    case 'BUY_ASSET': {
      const { symbol, qty, price } = action.payload;
      const total = qty * price;
      if (total > state.cash) return state;

      const existing = state.holdings[symbol];
      const newQty = existing ? existing.qty + qty : qty;
      const newAvgPrice = existing
        ? (existing.avgPrice * existing.qty + price * qty) / newQty
        : price;

      const order = {
        id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        symbol,
        type: 'BUY',
        qty,
        price,
        total,
        timestamp: new Date().toISOString(),
        status: 'FILLED',
      };

      return {
        ...state,
        cash: state.cash - total,
        holdings: {
          ...state.holdings,
          [symbol]: { qty: newQty, avgPrice: newAvgPrice },
        },
        orders: [order, ...state.orders],
      };
    }

    case 'SELL_ASSET': {
      const { symbol, qty, price } = action.payload;
      const holding = state.holdings[symbol];
      if (!holding || holding.qty < qty) return state;

      const total = qty * price;
      const remainingQty = holding.qty - qty;

      const order = {
        id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        symbol,
        type: 'SELL',
        qty,
        price,
        total,
        timestamp: new Date().toISOString(),
        status: 'FILLED',
      };

      const newHoldings = { ...state.holdings };
      if (remainingQty <= 0) {
        delete newHoldings[symbol];
      } else {
        newHoldings[symbol] = { qty: remainingQty, avgPrice: holding.avgPrice };
      }

      return {
        ...state,
        cash: state.cash + total,
        holdings: newHoldings,
        orders: [order, ...state.orders],
      };
    }

    case 'ADD_TO_WATCHLIST': {
      const { symbol } = action.payload;
      if (state.watchlist.includes(symbol)) return state;
      return {
        ...state,
        watchlist: [...state.watchlist, symbol],
      };
    }

    case 'REMOVE_FROM_WATCHLIST': {
      const { symbol } = action.payload;
      return {
        ...state,
        watchlist: state.watchlist.filter((s) => s !== symbol),
      };
    }

    case 'REORDER_WATCHLIST': {
      return {
        ...state,
        watchlist: action.payload,
      };
    }

    case 'UPDATE_PRICES': {
      return {
        ...state,
        prices: { ...state.prices, ...action.payload },
      };
    }

    case 'SET_FILTER': {
      return {
        ...state,
        assetFilter: action.payload,
      };
    }

    case 'RESET_PORTFOLIO': {
      return {
        ...defaultState,
        prices: state.prices, // keep live prices
      };
    }

    default:
      return state;
  }
}

// ===== Provider =====
export function TradingProvider({ children }) {
  const [state, rawDispatch] = useReducer(tradingReducer, null, loadState);

  // Wrap dispatch to persist on every action (except price updates for perf)
  const dispatch = useCallback((action) => {
    rawDispatch(action);
  }, []);

  // Persist state changes (debounced for price updates)
  useEffect(() => {
    // Persist everything except transient price data can be re-simulated
    const timeout = setTimeout(() => {
      persistState(state);
    }, 500);
    return () => clearTimeout(timeout);
  }, [state]);

  return (
    <TradingContext.Provider value={{ state, dispatch }}>
      {children}
    </TradingContext.Provider>
  );
}

export function useTrading() {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
}

export default TradingContext;
