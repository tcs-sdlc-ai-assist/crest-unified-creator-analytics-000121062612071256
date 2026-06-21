/**
 * Format a number with K/M suffixes for large values.
 * @param {number} value
 * @param {number} [decimals=1] - Decimal places for suffixed values
 * @returns {string}
 */
export function formatNumber(value, decimals = 1) {
  if (value == null || isNaN(value)) {
    return '0';
  }

  const absValue = Math.abs(value);

  if (absValue >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(decimals)}M`;
  }

  if (absValue >= 1_000) {
    return `${(value / 1_000).toFixed(decimals)}K`;
  }

  return value.toLocaleString();
}

/**
 * Format a decimal value as a percentage string.
 * @param {number} value - Decimal value (e.g. 0.045 for 4.5%)
 * @param {number} [decimals=1] - Decimal places
 * @returns {string}
 */
export function formatPercent(value, decimals = 1) {
  if (value == null || isNaN(value)) {
    return '0%';
  }

  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Format an ISO date string into a human-readable format.
 * @param {string} dateString - ISO 8601 date string
 * @param {object} [options] - Intl.DateTimeFormat options
 * @returns {string}
 */
export function formatDate(dateString, options = {}) {
  if (!dateString) {
    return '';
  }

  try {
    const date = new Date(dateString);
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    };
    return new Intl.DateTimeFormat('en-US', defaultOptions).format(date);
  } catch {
    return dateString;
  }
}

/**
 * Format a number as currency (USD by default).
 * @param {number} value
 * @param {string} [currency='USD']
 * @returns {string}
 */
export function formatCurrency(value, currency = 'USD') {
  if (value == null || isNaN(value)) {
    return '$0.00';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a delta value with +/- prefix.
 * @param {number} value
 * @param {number} [decimals=1] - Decimal places
 * @returns {string}
 */
export function formatDelta(value, decimals = 1) {
  if (value == null || isNaN(value)) {
    return '0';
  }

  const prefix = value > 0 ? '+' : '';
  const absValue = Math.abs(value);

  if (absValue >= 1_000_000) {
    return `${prefix}${(value / 1_000_000).toFixed(decimals)}M`;
  }

  if (absValue >= 1_000) {
    return `${prefix}${(value / 1_000).toFixed(decimals)}K`;
  }

  return `${prefix}${value.toLocaleString()}`;
}
