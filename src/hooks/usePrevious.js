import { useRef, useEffect } from 'react';

/**
 * Custom hook that returns the previous value of a variable.
 * Useful for detecting price changes.
 * @param {*} value - The value to track
 * @returns {*} The previous value
 */
export default function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
