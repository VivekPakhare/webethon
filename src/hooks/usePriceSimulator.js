import { useEffect, useRef } from 'react';
import assets from '../data/assets';

/**
 * Custom hook that simulates live price movements.
 * Runs every 2500ms, applying a random walk to each asset price.
 * Dispatches UPDATE_PRICES to the trading context.
 *
 * @param {Function} dispatch - TradingContext dispatch function
 * @param {Object} currentPrices - Current prices object from state
 */
export default function usePriceSimulator(dispatch, currentPrices) {
  const pricesRef = useRef(currentPrices);

  // Keep ref in sync with latest prices
  useEffect(() => {
    pricesRef.current = currentPrices;
  }, [currentPrices]);

  useEffect(() => {
    const interval = setInterval(() => {
      const prices = pricesRef.current;
      const updatedPrices = {};

      assets.forEach((asset) => {
        const prevPrice = prices[asset.symbol] ?? asset.price;
        // Random walk: slight upward bias removed (0.488 instead of 0.5)
        const change = (Math.random() - 0.488) * 0.004;
        const newPrice = prevPrice * (1 + change);
        // Ensure price never goes negative
        updatedPrices[asset.symbol] = Math.max(newPrice, 0.0001);
      });

      dispatch({ type: 'UPDATE_PRICES', payload: updatedPrices });
    }, 2500);

    return () => clearInterval(interval);
  }, [dispatch]);
}
