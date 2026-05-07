import { useState, useEffect, useRef } from 'react';
import usePrevious from '../../hooks/usePrevious';
import { formatCurrency } from '../../utils/formatters';

/**
 * AnimatedPrice — displays a price that flashes green/red on change.
 * Uses CSS class swapping with a 600ms timeout.
 *
 * @param {number} value - current price
 * @param {string} className - additional tailwind classes
 * @param {function} formatter - optional custom formatter (defaults to formatCurrency)
 */
export default function AnimatedPrice({ value, className = '', formatter }) {
  const prevValue = usePrevious(value);
  const [flash, setFlash] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (prevValue !== undefined && prevValue !== value) {
      // Clear any existing timeout
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      setFlash(value > prevValue ? 'price-flash-up' : 'price-flash-down');
      timeoutRef.current = setTimeout(() => setFlash(''), 600);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [value, prevValue]);

  const displayValue = formatter ? formatter(value) : formatCurrency(value);

  return (
    <span className={`tabular-nums transition-colors ${flash} ${className}`} data-price>
      {displayValue}
    </span>
  );
}
