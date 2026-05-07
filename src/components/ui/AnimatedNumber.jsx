import { useState, useEffect, useRef } from 'react';

/**
 * Animated number component that smoothly transitions between values.
 * A reliable replacement for react-countup that avoids ESM/CJS interop issues.
 */
export default function AnimatedNumber({
  value,
  duration = 800,
  decimals = 2,
  prefix = '',
  suffix = '',
  separator = ',',
  className = '',
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = value;
    prevValueRef.current = value;

    if (startValue === endValue) return;

    const startTime = performance.now();

    function animate(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (endValue - startValue) * eased;

      setDisplayValue(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    }

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [value, duration]);

  // Format number with commas
  const formatted = (() => {
    const num = Math.abs(displayValue).toFixed(decimals);
    const parts = num.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    const sign = displayValue < 0 ? '-' : '';
    return `${sign}${prefix}${parts.join('.')}${suffix}`;
  })();

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}
