/**
 * Format a number as USD currency string.
 * @param {number} n
 * @returns {string} e.g. "$1,234.56"
 */
export function formatCurrency(n) {
  if (n == null || isNaN(n)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/**
 * Format a number as a percentage string with sign.
 * @param {number} n - e.g. 2.34
 * @returns {string} e.g. "+2.34%"
 */
export function formatPercent(n) {
  if (n == null || isNaN(n)) return '0.00%';
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

/**
 * Format large volume numbers into human-readable strings.
 * @param {number} n
 * @returns {string} e.g. "1.2M", "4.5B", "830.0K"
 */
export function formatVolume(n) {
  if (n == null || isNaN(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000_000) return (n / 1_000_000_000_000).toFixed(1) + 'T';
  if (abs >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (abs >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (abs >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

/**
 * Format price with exactly 2 decimal places, using tabular-nums styling.
 * For very small prices (< $1), uses up to 6 decimal places.
 * @param {number} n
 * @returns {string} e.g. "189.84"
 */
export function formatPrice(n) {
  if (n == null || isNaN(n)) return '0.00';
  if (Math.abs(n) < 1 && Math.abs(n) > 0) {
    return n.toFixed(4);
  }
  return n.toFixed(2);
}
