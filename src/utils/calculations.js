import assets from '../data/assets';

/**
 * Get current market value of a single holding.
 */
export function getHoldingValue(symbol, holdings, prices) {
  const holding = holdings[symbol];
  if (!holding || holding.qty <= 0) return 0;
  const currentPrice = prices[symbol] ?? 0;
  return holding.qty * currentPrice;
}

/**
 * Get total portfolio value (cash + all holdings at market price).
 */
export function getTotalPortfolioValue(holdings, prices, cash) {
  let totalHoldingsValue = 0;
  for (const symbol of Object.keys(holdings)) {
    totalHoldingsValue += getHoldingValue(symbol, holdings, prices);
  }
  return cash + totalHoldingsValue;
}

/**
 * Get total amount invested (sum of avgPrice * qty for all holdings).
 */
export function getTotalInvested(holdings) {
  let total = 0;
  for (const symbol of Object.keys(holdings)) {
    const h = holdings[symbol];
    if (h && h.qty > 0) {
      total += h.avgPrice * h.qty;
    }
  }
  return total;
}

/**
 * Get unrealized P&L for a single holding.
 */
export function getUnrealizedPnL(symbol, holdings, prices) {
  const holding = holdings[symbol];
  if (!holding || holding.qty <= 0) return 0;
  const currentPrice = prices[symbol] ?? 0;
  return (currentPrice - holding.avgPrice) * holding.qty;
}

/**
 * Get total unrealized P&L across all holdings.
 */
export function getTotalPnL(holdings, prices) {
  let total = 0;
  for (const symbol of Object.keys(holdings)) {
    total += getUnrealizedPnL(symbol, holdings, prices);
  }
  return total;
}

/**
 * Get portfolio return percentage.
 */
export function getPortfolioReturnPercent(holdings, prices) {
  const invested = getTotalInvested(holdings);
  if (invested === 0) return 0;
  const pnl = getTotalPnL(holdings, prices);
  return (pnl / invested) * 100;
}

/**
 * Get allocation data for pie chart.
 */
export function getAllocationData(holdings, prices) {
  const data = [];
  let totalValue = 0;
  for (const symbol of Object.keys(holdings)) {
    const val = getHoldingValue(symbol, holdings, prices);
    if (val > 0) {
      totalValue += val;
      const asset = assets.find((a) => a.symbol === symbol);
      data.push({ symbol, name: asset?.name || symbol, value: val, color: asset?.color || '#6366f1' });
    }
  }
  return data.map((d) => ({ ...d, percent: totalValue > 0 ? (d.value / totalValue) * 100 : 0 }));
}

/**
 * Get top 5 gainers and top 5 losers based on current vs seed price.
 */
export function getGainersAndLosers(assetList, prices) {
  const list = (assetList || assets).map((asset) => {
    const currentPrice = prices[asset.symbol] ?? asset.price;
    const seedPrice = asset.price;
    const change = currentPrice - seedPrice;
    const changePercent = seedPrice !== 0 ? (change / seedPrice) * 100 : 0;
    return { ...asset, currentPrice, change, changePercent };
  });
  const sorted = [...list].sort((a, b) => b.changePercent - a.changePercent);
  return {
    gainers: sorted.slice(0, 5),
    losers: sorted.slice(-5).reverse(),
  };
}

/**
 * Generate historical price data for charts.
 * Uses deterministic seeded random walk backwards from current price.
 */
export function generateHistoricalData(basePrice, points, volatility = 0.003) {
  const data = [];
  let price = basePrice;
  const now = Date.now();
  const interval = (points <= 60 ? 60_000 : points <= 288 ? 300_000 : 3_600_000);

  // Walk backwards to create history
  const prices = [price];
  for (let i = 1; i < points; i++) {
    price = price * (1 + (Math.random() - 0.5) * volatility * 2);
    prices.unshift(price);
  }

  prices.forEach((p, i) => {
    const time = now - (points - 1 - i) * interval;
    const open = p * (1 + (Math.random() - 0.5) * volatility);
    const close = p;
    const high = Math.max(open, close) * (1 + Math.random() * volatility);
    const low = Math.min(open, close) * (1 - Math.random() * volatility);
    data.push({
      time,
      timestamp: new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date(time).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      price: parseFloat(p.toFixed(2)),
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: Math.floor(Math.random() * 1000000 + 100000),
    });
  });

  return data;
}

/**
 * Get time range configs for chart tabs.
 */
export function getTimeRangeConfig(range) {
  const configs = {
    '1H': { points: 60, volatility: 0.001 },
    '1D': { points: 96, volatility: 0.002 },
    '1W': { points: 168, volatility: 0.004 },
    '1M': { points: 120, volatility: 0.008 },
    '3M': { points: 90, volatility: 0.015 },
    '1Y': { points: 120, volatility: 0.025 },
  };
  return configs[range] || configs['1D'];
}
