/**
 * Advanced chart data generation with configurable time ranges.
 * Each range has specific point counts, intervals, and volatility.
 */

const RANGE_CONFIG = {
  '1H': { points: 60, volatility: 0.002, label: '1 min' },
  '1D': { points: 48, volatility: 0.004, label: '30 min' },
  '1W': { points: 42, volatility: 0.01, label: '4 hours' },
  '1M': { points: 30, volatility: 0.02, label: 'Daily' },
  '3M': { points: 90, volatility: 0.025, label: 'Daily' },
  '1Y': { points: 52, volatility: 0.04, label: 'Weekly' },
};

/**
 * Get the interval in milliseconds for a given range.
 */
function getIntervalMs(range) {
  switch (range) {
    case '1H': return 60 * 1000;          // 1 minute
    case '1D': return 30 * 60 * 1000;     // 30 minutes
    case '1W': return 4 * 60 * 60 * 1000; // 4 hours
    case '1M': return 24 * 60 * 60 * 1000; // 1 day
    case '3M': return 24 * 60 * 60 * 1000; // 1 day
    case '1Y': return 7 * 24 * 60 * 60 * 1000; // 1 week
    default: return 60 * 1000;
  }
}

/**
 * Format timestamp based on range context.
 */
function formatTimestamp(date, range) {
  switch (range) {
    case '1H':
    case '1D':
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    case '1W':
      return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    case '1M':
    case '3M':
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    case '1Y':
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    default:
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

/**
 * Generate historical OHLCV data working backwards from the current price.
 * Uses a random walk with configurable volatility per range.
 *
 * @param {number} currentPrice - Current live price
 * @param {string} range - One of '1H', '1D', '1W', '1M', '3M', '1Y'
 * @returns {Array} Array of { time, timestamp, date, price, open, high, low, close, volume }
 */
export function generateHistoricalData(currentPrice, range = '1D') {
  const config = RANGE_CONFIG[range] || RANGE_CONFIG['1D'];
  const { points, volatility } = config;
  const intervalMs = getIntervalMs(range);
  const now = Date.now();

  // Generate prices backwards from current price
  const prices = [currentPrice];
  let p = currentPrice;
  for (let i = 1; i < points; i++) {
    const change = (Math.random() - 0.49) * volatility;
    // Work backwards: subtract the change to go back in time
    p = p / (1 + change);
    prices.unshift(parseFloat(p.toFixed(2)));
  }

  // Build OHLCV data points
  return prices.map((price, i) => {
    const time = now - (points - 1 - i) * intervalMs;
    const d = new Date(time);

    // Generate realistic OHLC from the price point
    const spread = price * volatility * 0.5;
    const open = parseFloat((price + (Math.random() - 0.5) * spread).toFixed(2));
    const close = parseFloat(price.toFixed(2));
    const high = parseFloat((Math.max(open, close) + Math.random() * spread * 0.8).toFixed(2));
    const low = parseFloat((Math.min(open, close) - Math.random() * spread * 0.8).toFixed(2));
    const volume = Math.floor(Math.random() * 500000 + 50000);

    return {
      time,
      timestamp: formatTimestamp(d, range),
      date: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      price: close,
      open,
      high,
      low,
      close,
      volume,
    };
  });
}

/**
 * Get config for a time range (for external use).
 */
export function getRangeConfig(range) {
  return RANGE_CONFIG[range] || RANGE_CONFIG['1D'];
}
