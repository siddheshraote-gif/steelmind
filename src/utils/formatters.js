/**
 * Utility functions for formatting numbers, currency, percentages, and other values
 */

/**
 * Format number with thousands separator and specified decimals
 * @param {number} n - Number to format
 * @param {number} decimals - Number of decimal places (default 2)
 * @returns {string} - Formatted number
 */
export const formatNumber = (n, decimals = 2) => {
  if (n === null || n === undefined) return '—';
  return Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Format as Indian Rupees currency
 * @param {number} n - Amount to format
 * @param {boolean} compact - Show in Cr/Lakh (default false)
 * @returns {string} - Currency formatted string
 */
export const formatCurrency = (n, compact = false) => {
  if (n === null || n === undefined) return '—';

  if (compact) {
    if (n >= 10000000) {
      return '₹' + (n / 10000000).toLocaleString('en-IN', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }) + ' Cr';
    }
    if (n >= 100000) {
      return '₹' + (n / 100000).toLocaleString('en-IN', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }) + ' Lakh';
    }
  }

  return '₹' + Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

/**
 * Format as percentage
 * @param {number} n - Value (0-100 or 0-1)
 * @param {number} decimals - Number of decimal places (default 1)
 * @returns {string} - Percentage string
 */
export const formatPercent = (n, decimals = 1) => {
  if (n === null || n === undefined) return '—';

  // Assume if n > 1, it's already 0-100; otherwise multiply by 100
  const value = n > 1 ? n : n * 100;

  return Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }) + '%';
};

/**
 * Format delta (difference) with color coding
 * @param {number} current - Current value
 * @param {number} target - Target value
 * @param {boolean} isLowerBetter - Whether lower is better (default false)
 * @returns {object} - { text, color, icon }
 */
export const formatDelta = (current, target, isLowerBetter = false) => {
  if (current === null || current === undefined || target === null || target === undefined) {
    return { text: '—', color: 'neutral', icon: '—' };
  }

  const delta = current - target;
  const deltaPercent = (delta / Math.abs(target)) * 100;
  const text = `${delta > 0 ? '+' : ''}${deltaPercent.toFixed(1)}%`;

  // Determine color based on whether delta is favorable
  let color = 'neutral';
  let icon = '→';

  if (isLowerBetter) {
    if (delta < 0) {
      color = 'green';
      icon = '↓'; // Lower is good
    } else if (delta > 0) {
      color = 'red';
      icon = '↑'; // Higher is bad
    }
  } else {
    if (delta > 0) {
      color = 'green';
      icon = '↑'; // Higher is good
    } else if (delta < 0) {
      color = 'red';
      icon = '↓'; // Lower is bad
    }
  }

  return { text, color, icon };
};

/**
 * Format ISO timestamp to human-readable string
 * @param {string} iso - ISO 8601 timestamp
 * @param {string} format - 'short', 'long', 'time' (default 'short')
 * @returns {string} - Formatted timestamp
 */
export const formatTimestamp = (iso, format = 'short') => {
  if (!iso) return '—';

  const date = new Date(iso);

  if (format === 'time') {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  if (format === 'long') {
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // short format (default)
  return date.toLocaleDateString('en-IN', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Determine KPI status (green/amber/red) based on value and target
 * @param {number} value - Current value
 * @param {number} target - Target value
 * @param {boolean} isLowerBetter - Whether lower is better (default false for most KPIs)
 * @returns {string} - 'green', 'amber', or 'red'
 */
export const getKpiStatus = (value, target, isLowerBetter = false) => {
  if (value === null || value === undefined || target === null || target === undefined) {
    return 'neutral';
  }

  const tolerance = Math.abs(target) * 0.05; // 5% tolerance band

  if (isLowerBetter) {
    // Lower is better (e.g., cost, coke rate)
    if (value <= target) return 'green'; // At or below target
    if (value <= target + tolerance) return 'amber'; // Within 5% above
    return 'red'; // More than 5% above target
  } else {
    // Higher is better (e.g., efficiency, quality %)
    if (value >= target) return 'green'; // At or above target
    if (value >= target - tolerance) return 'amber'; // Within 5% below
    return 'red'; // More than 5% below target
  }
};

/**
 * Format production quantity with appropriate units
 * @param {number} value - Production value
 * @param {string} unit - Base unit (T, Gcal, etc.)
 * @returns {string} - Formatted with appropriate multiplier
 */
export const formatProduction = (value, unit = 'T') => {
  if (value === null || value === undefined) return '—';

  if (unit === 'T') {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(2) + ' MT';
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + ' KT';
    }
    return value.toFixed(0) + ' T';
  }

  if (unit === 'Gcal') {
    return value.toFixed(2) + ' Gcal';
  }

  return formatNumber(value, 2) + ' ' + unit;
};

/**
 * Format time duration in human-readable format
 * @param {number} hours - Duration in hours
 * @returns {string} - Formatted duration (e.g., "2d 3h 25m")
 */
export const formatDuration = (hours) => {
  if (hours === null || hours === undefined) return '—';

  const days = Math.floor(hours / 24);
  const mins = Math.floor((hours % 1) * 60);
  const hrs = Math.floor(hours) % 24;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hrs > 0) parts.push(`${hrs}h`);
  if (mins > 0) parts.push(`${mins}m`);

  return parts.join(' ') || '0m';
};

/**
 * Format decimal as temperature string
 * @param {number} celsius - Temperature in Celsius
 * @returns {string} - Formatted temperature
 */
export const formatTemperature = (celsius) => {
  if (celsius === null || celsius === undefined) return '—';
  return Math.round(celsius) + '°C';
};

/**
 * Format decimal as ratio (e.g., 1.09:1)
 * @param {number} value - Ratio value
 * @returns {string} - Formatted ratio
 */
export const formatRatio = (value) => {
  if (value === null || value === undefined) return '—';
  return value.toFixed(2) + ':1';
};

/**
 * Batch format multiple numbers with same decimal precision
 * @param {array} values - Array of numbers
 * @param {number} decimals - Decimal places
 * @returns {array} - Formatted strings
 */
export const formatBatch = (values, decimals = 2) => {
  return values.map(v => formatNumber(v, decimals));
};

/**
 * Get status color for use in charts/alerts
 * @param {string} status - 'green', 'amber', 'red', 'neutral'
 * @returns {string} - Hex color code
 */
export const getStatusColor = (status) => {
  const colors = {
    green: '#10b981',
    amber: '#f59e0b',
    red: '#ef4444',
    neutral: '#94a3b8',
  };
  return colors[status] || colors.neutral;
};

/**
 * Abbreviate equipment names
 * @param {string} equipmentName - Full equipment name
 * @returns {string} - Abbreviated name
 */
export const abbreviateEquipment = (equipmentName) => {
  const abbreviations = {
    'Coke Oven': 'CO',
    'Sinter Plant': 'SP',
    'Pellet Plant': 'PP',
    'Blast Furnace': 'BF',
    'Basic Oxygen Furnace': 'BOF',
    'Ladle Furnace': 'LF',
    'Continuous Casting': 'CC',
    'Utilities': 'UTL',
  };
  return abbreviations[equipmentName] || equipmentName;
};
