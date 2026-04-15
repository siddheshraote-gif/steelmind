/**
 * Plant-level KPIs for AISL 4 MTPA Integrated Steel Plant
 * Unified backend data model — one read populates all views
 *
 * DATA SYNCHRONIZATION RULES:
 * - Day view: shows T/day, ₹/T, % as-is
 * - MTD view: production = sum of daily totals, yield = weighted avg, cost = weighted avg
 * - All views read from the SAME source — no separate data stores
 */

const DAY_NUMBER = 14; // April 14 — 14 days into month

// Generate realistic shift-wise data for one month (30 days × 3 shifts)
const SHIFTS = ['A', 'B', 'C'];
const generateShiftData = (baseDailyRate, variance) => {
  const shifts = [];
  for (let day = 1; day <= 30; day++) {
    for (let s = 0; s < 3; s++) {
      const shiftRate = baseDailyRate / 3;
      const shiftVariance = (Math.random() - 0.45) * variance;
      shifts.push({
        day,
        shift: SHIFTS[s],
        value: Math.round(Math.max(shiftRate + shiftVariance, shiftRate * 0.85) * 10) / 10,
        timestamp: new Date(2026, 3, day, s * 8, 0, 0).toISOString(),
      });
    }
  }
  return shifts;
};

const aggregateDaily = (shifts, method = 'sum') => {
  const daily = {};
  shifts.forEach(s => {
    if (!daily[s.day]) daily[s.day] = [];
    daily[s.day].push(s.value);
  });
  return Object.entries(daily).map(([day, values]) => ({
    day: parseInt(day),
    value: method === 'sum'
      ? values.reduce((a, b) => a + b, 0)
      : values.reduce((a, b) => a + b, 0) / values.length,
  }));
};

const getMtdValue = (dailyData, dayNumber, method = 'sum') => {
  const relevant = dailyData.filter(d => d.day <= dayNumber);
  if (relevant.length === 0) return 0;
  if (method === 'sum') return Math.round(relevant.reduce((a, b) => a + b.value, 0));
  return Math.round(relevant.reduce((a, b) => a + b.value, 0) / relevant.length * 10) / 10;
};

const generateTrend = (baseline, variance = 2, points = 30) => {
  const trend = [];
  let value = baseline;
  for (let i = 0; i < points; i++) {
    value += (Math.random() - 0.5) * variance;
    trend.push(Math.round(Math.max(value, baseline - variance * 2) * 10) / 10);
  }
  return trend;
};

// Status determination — single source of truth used everywhere
export const getStatus = (value, target, isLowerBetter = false) => {
  if (value === 0 && target === 0) return 'green';
  const tolerance = Math.abs(target) * 0.05;
  if (isLowerBetter) {
    if (value <= target) return 'green';
    if (value <= target + tolerance) return 'amber';
    return 'red';
  } else {
    if (value >= target) return 'green';
    if (value >= target - tolerance) return 'amber';
    return 'red';
  }
};

// ─── Shift-wise production data ───────────────────────────────────
const productionShifts = generateShiftData(10800, 400);
const productionDaily = aggregateDaily(productionShifts, 'sum');
const yieldRate = 0.962;
const finishedSteelShifts = productionShifts.map(s => ({
  ...s,
  value: Math.round(s.value * (yieldRate + (Math.random() - 0.5) * 0.02) * 10) / 10,
}));
const finishedSteelDaily = aggregateDaily(finishedSteelShifts, 'sum');

// ─── Plant KPIs ───────────────────────────────────────────────────
export const plantData = {
  production: {
    value: 10250, unit: 'T/day', mtdUnit: 'T',
    target: 10800,
    mtdTarget: 10800 * DAY_NUMBER,
    mtdActual: getMtdValue(productionDaily, DAY_NUMBER, 'sum'),
    trend: generateTrend(10250, 150),
    status: getStatus(10250, 10800, false),
    isLowerBetter: false,
    dailyData: productionDaily, shiftData: productionShifts,
  },
  finishedSteel: {
    value: Math.round(10250 * yieldRate), unit: 'T/day', mtdUnit: 'T',
    target: Math.round(10800 * yieldRate),
    mtdTarget: Math.round(10800 * yieldRate * DAY_NUMBER),
    mtdActual: getMtdValue(finishedSteelDaily, DAY_NUMBER, 'sum'),
    trend: generateTrend(10250 * yieldRate, 120),
    status: getStatus(Math.round(10250 * yieldRate), Math.round(10800 * yieldRate), false),
    isLowerBetter: false,
  },
  conversionCost: {
    value: 32450, unit: '₹/T', mtdUnit: '₹/T',
    target: 31500, mtdTarget: 31500, mtdActual: 32280,
    trend: generateTrend(32450, 500),
    status: getStatus(32450, 31500, true),
    isLowerBetter: true,
  },
  oee: {
    value: 87.3, unit: '%', mtdUnit: '%',
    target: 90, mtdTarget: 90, mtdActual: 87.8,
    trend: generateTrend(87.3, 1.5),
    status: getStatus(87.3, 90, false),
    isLowerBetter: false,
  },
  quality: {
    value: 98.2, unit: '% prime', mtdUnit: '% prime',
    target: 99, mtdTarget: 99, mtdActual: 98.4,
    trend: generateTrend(98.2, 0.8),
    status: getStatus(98.2, 99, false),
    isLowerBetter: false,
  },
  safety: {
    value: 0, unit: 'LTI', mtdUnit: 'LTI',
    target: 0, mtdTarget: 0, mtdActual: 0,
    streak: 142, streakUnit: 'days',
    trend: Array(30).fill(0), status: 'green',
    isLowerBetter: true,
  },
  energy: {
    value: 5.82, unit: 'Gcal/T', mtdUnit: 'Gcal/T',
    target: 5.6, mtdTarget: 5.6, mtdActual: 5.78,
    trend: generateTrend(5.82, 0.15),
    status: getStatus(5.82, 5.6, true),
    isLowerBetter: true,
  },
  availability: {
    value: 94.1, unit: '%', mtdUnit: '%',
    target: 96, mtdTarget: 96, mtdActual: 94.5,
    trend: generateTrend(94.1, 1.2),
    status: getStatus(94.1, 96, false),
    isLowerBetter: false,
  },
  throughputVsPlan: {
    value: Math.round((10250 / 10800) * 1000) / 10,
    unit: '% of plan', mtdUnit: '% of plan',
    target: 100, mtdTarget: 100, mtdActual: null,
    trend: generateTrend(94.9, 2),
    status: getStatus(94.9, 100, false),
    isLowerBetter: false,
  },
  qualityBreakdown: {
    hr: { name: 'Hot Rolled — First Pass Yield', value: 98.5, target: 99.0, unit: '%' },
    cr: { name: 'Cold Rolled — Final Yield', value: 97.8, target: 98.5, unit: '%' },
  },
  productionPlan: {
    dailyPlan: 10800,
    monthlyPlan: 324000,
    mtdActual: null,
    mtdPlan: 10800 * DAY_NUMBER,
    dayNumber: DAY_NUMBER,
    planTrend: Array(30).fill(10800),
  },
};

plantData.productionPlan.mtdActual = plantData.production.mtdActual;
plantData.throughputVsPlan.mtdActual = Math.round(
  (plantData.production.mtdActual / plantData.productionPlan.mtdPlan) * 1000
) / 10;

export const plantMeta = {
  name: 'AISL — Arya Integrated Steel Limited',
  location: 'Kendujhar, Odisha',
  capacity: '4 MTPA',
  units: 9,
  dayNumber: DAY_NUMBER,
};

// MTD computation helper for components
export const computeMtdKpi = (kpi, dayNumber = DAY_NUMBER) => {
  if (!kpi) return null;
  const isRate = kpi.unit?.includes('%') || kpi.unit?.includes('₹') || kpi.unit?.includes('Gcal') || kpi.unit?.includes('LTI');
  const val = kpi.mtdActual ?? (isRate ? kpi.value : Math.round(kpi.value * dayNumber));
  const tgt = kpi.mtdTarget ?? (isRate ? kpi.target : Math.round(kpi.target * dayNumber));
  return {
    value: val,
    unit: kpi.mtdUnit || kpi.unit,
    target: tgt,
    status: getStatus(val, tgt, kpi.isLowerBetter),
  };
};
