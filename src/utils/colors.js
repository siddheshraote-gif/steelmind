/**
 * Color constants and palettes for SteelMind UI
 * Purple Consulting Theme — Bold, professional, Fortune-500 ready
 */

// Primary Purple Palette
export const PURPLE = {
  deep: '#7B2D8E',    // Primary headings, key UI elements
  rich: '#5C1A6E',    // Dark accents, sidebar, hover states
  vivid: '#A020F0',   // CTA buttons, highlights, active states
  soft: '#E8D5F5',    // Light backgrounds, card fills, tints
};

// Status indicator colors (semantic)
export const STATUS_COLORS = {
  green: '#00B4A0',   // Teal — success/target met
  amber: '#D4A843',   // Gold — warning/near target
  red: '#E8636E',     // Coral — alert/below target
  neutral: '#8E8EA0', // Cool Gray — unknown
};

// Background variants (lighter shades)
export const STATUS_BG = {
  green: '#e6f9f6',
  amber: '#fdf6e3',
  red: '#fdeaec',
  neutral: '#F4F3F7',
};

// Text variants (darker shades)
export const STATUS_TEXT = {
  green: '#00897B',
  amber: '#A68520',
  red: '#C62828',
  neutral: '#4A4A5A',
};

// Border variants
export const STATUS_BORDER = {
  green: '#80CBC4',
  amber: '#E6C875',
  red: '#EF9A9A',
  neutral: '#8E8EA0',
};

// Chart colors — ordered per consulting theme spec
export const CHART_COLORS = [
  '#7B2D8E', // Deep Purple
  '#00B4A0', // Teal
  '#D4A843', // Gold
  '#5B9BD5', // Sky Blue
  '#E8636E', // Coral
  '#A020F0', // Vivid Purple
];

// Equipment brand colors — purple-anchored palette
export const EQUIPMENT_COLORS = {
  CO: '#E8636E',   // Coral — Coke Oven (heat)
  SP: '#D4A843',   // Gold — Sinter Plant
  PP: '#5B9BD5',   // Sky Blue — Pellet Plant
  BF: '#7B2D8E',   // Deep Purple — Blast Furnace (primary)
  BOF: '#A020F0',  // Vivid Purple — BOF
  LF: '#00B4A0',   // Teal — Ladle Furnace
  CC: '#00897B',   // Dark Teal — Continuous Casting
  HRM: '#FF7043',  // Deep Orange — Hot Rolling Mill
  CRM: '#5C6BC0',  // Indigo — Cold Rolling Mill
  PLT: '#5C1A6E',  // Rich Purple — Plant-Wide
};

// Equipment brand backgrounds
export const EQUIPMENT_BG = {
  CO: '#fdeaec',
  SP: '#fdf6e3',
  PP: '#eaf2fb',
  BF: '#E8D5F5',
  BOF: '#f3e8ff',
  LF: '#e6f9f6',
  CC: '#e0f2f1',
  HRM: '#fbe9e7',
  CRM: '#e8eaf6',
  PLT: '#ede0f5',
};

// KPI metric colors
export const KPI_COLORS = {
  production: '#7B2D8E',     // Deep Purple
  cost: '#E8636E',           // Coral
  quality: '#00B4A0',        // Teal
  reliability: '#A020F0',    // Vivid Purple
  safety: '#00897B',         // Dark Teal
  energy: '#D4A843',         // Gold
  efficiency: '#5B9BD5',     // Sky Blue
};

// Trend indicators
export const TREND_COLORS = {
  up: '#00B4A0',      // Teal (improving)
  down: '#E8636E',    // Coral (declining)
  flat: '#8E8EA0',    // Cool Gray (stable)
};

// Component backgrounds
export const COMPONENT_BG = {
  primary: '#FFFFFF',
  secondary: '#F4F3F7',
  tertiary: '#E8D5F5',
  hover: '#f0e6f6',
  disabled: '#F4F3F7',
};

// Border colors
export const BORDER_COLORS = {
  light: '#8E8EA0',
  medium: '#8E8EA0',
  dark: '#4A4A5A',
  focus: '#A020F0',
};

// Opacity variants
export const OPACITY = {
  0: '0',
  5: '0.05',
  10: '0.1',
  25: '0.25',
  50: '0.5',
  75: '0.75',
  100: '1',
};

// Gradient definitions — purple consulting
export const GRADIENTS = {
  success: 'linear-gradient(135deg, #00B4A0 0%, #4DD0C0 100%)',
  warning: 'linear-gradient(135deg, #D4A843 0%, #E6C875 100%)',
  danger: 'linear-gradient(135deg, #E8636E 0%, #EF9A9A 100%)',
  info: 'linear-gradient(135deg, #5B9BD5 0%, #8BB8E8 100%)',
  primary: 'linear-gradient(135deg, #7B2D8E 0%, #A020F0 100%)',
  dark: 'linear-gradient(135deg, #5C1A6E 0%, #7B2D8E 100%)',
  bf: 'linear-gradient(135deg, #5C1A6E 0%, #7B2D8E 100%)',
  co: 'linear-gradient(135deg, #E8636E 0%, #EF9A9A 100%)',
};

/**
 * Get status color by name
 */
export const getStatusColor = (status) => {
  return STATUS_COLORS[status] || STATUS_COLORS.neutral;
};

/**
 * Get status background color
 */
export const getStatusBg = (status) => {
  return STATUS_BG[status] || STATUS_BG.neutral;
};

/**
 * Get equipment brand color
 */
export const getEquipmentColor = (equipmentId) => {
  return EQUIPMENT_COLORS[equipmentId] || '#8E8EA0';
};

/**
 * Generate status badge CSS
 */
export const getStatusStyle = (status) => {
  return {
    backgroundColor: getStatusBg(status),
    color: STATUS_TEXT[status] || STATUS_TEXT.neutral,
    borderColor: STATUS_BORDER[status] || STATUS_BORDER.neutral,
  };
};

/**
 * Get chart color by index
 */
export const getChartColor = (index) => {
  return CHART_COLORS[index % CHART_COLORS.length];
};

/**
 * Get contrasting text color for background
 */
export const getContrastingTextColor = (bgColor) => {
  const hex = bgColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#2D2D3D' : '#FFFFFF';
};

// Tailwind-compatible color utility map
export const TAILWIND_STATUS_MAP = {
  green: {
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-300',
    indicator: 'bg-teal-500',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-300',
    indicator: 'bg-amber-500',
  },
  red: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-300',
    indicator: 'bg-red-500',
  },
  neutral: {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-300',
    indicator: 'bg-slate-500',
  },
};
