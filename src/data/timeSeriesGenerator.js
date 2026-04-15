/**
 * Time Series Generator for ALL Equipment Units
 * Generates realistic shift-wise operational data with daily cycles,
 * shift patterns, and process anomalies for all 9 equipment areas.
 *
 * Each equipment group has 50-60 tags, refreshing ~every 10 minutes.
 * Data covers 1 month (30 days × 144 readings/day = 4320 points per tag).
 */

const POINTS_PER_DAY = 144; // every 10 minutes
const DAYS = 30;
const TOTAL_POINTS = POINTS_PER_DAY * DAYS;

// Generate a single time series
const generateTimeSeries = ({ baseline, noise, drift = 0, shiftEffect = 0, anomalyProb = 0.02, points = TOTAL_POINTS }) => {
  const data = [];
  let value = baseline;
  for (let i = 0; i < points; i++) {
    const hour = (i % POINTS_PER_DAY) / 6; // 0-24
    const dayOfMonth = Math.floor(i / POINTS_PER_DAY) + 1;

    // Daily cycle (process load varies by shift)
    const shiftCycle = Math.sin((hour / 24) * Math.PI * 2) * shiftEffect;

    // Slow drift
    value += drift / points;

    // Random noise
    const randomNoise = (Math.random() - 0.5) * noise * 2;

    // Occasional anomaly
    const anomaly = Math.random() < anomalyProb ? (Math.random() - 0.5) * noise * 6 : 0;

    const point = baseline + shiftCycle + randomNoise + anomaly + (value - baseline);
    data.push({
      timestamp: new Date(2026, 3, dayOfMonth, Math.floor(hour), (hour % 1) * 60, 0).toISOString(),
      value: Math.round(point * 100) / 100,
      day: dayOfMonth,
      hour: Math.round(hour * 10) / 10,
    });
  }
  return data;
};

// ─── Equipment Tag Definitions ────────────────────────────────────
// Each unit gets 50-60 tags covering: process params, raw materials,
// manipulated variables, output params, quality, equipment health

const EQUIPMENT_TAGS = {
  // ═══ SINTER PLANT (SP) ═══
  SP: [
    { tag: 'SP_BED_HEIGHT', baseline: 45, noise: 1.5, shiftEffect: 0.8, unit: 'mm' },
    { tag: 'SP_SUCTION', baseline: 1850, noise: 50, shiftEffect: 30, unit: 'Pa' },
    { tag: 'SP_IGN_TEMP', baseline: 1095, noise: 15, shiftEffect: 10, unit: '°C' },
    { tag: 'SP_STRAND_SPEED', baseline: 2.45, noise: 0.1, shiftEffect: 0.05, unit: 'm/min' },
    { tag: 'SP_ORE_FINES', baseline: 65, noise: 1.5, shiftEffect: 0.3, unit: '%' },
    { tag: 'SP_COKE_BREEZE', baseline: 5.0, noise: 0.3, shiftEffect: 0.1, unit: '%' },
    { tag: 'SP_LIMESTONE', baseline: 12.0, noise: 0.5, shiftEffect: 0.2, unit: '%' },
    { tag: 'SP_DOLOMITE', baseline: 8.0, noise: 0.3, shiftEffect: 0.1, unit: '%' },
    { tag: 'SP_RETURN_FINES', baseline: 10.0, noise: 0.8, shiftEffect: 0.3, unit: '%' },
    { tag: 'SP_PRODUCTION', baseline: 296, noise: 15, shiftEffect: 10, unit: 'T/hr' },
    { tag: 'SP_TI', baseline: 68.5, noise: 1.0, shiftEffect: 0.4, unit: '%' },
    { tag: 'SP_RDI', baseline: 26.2, noise: 0.6, shiftEffect: 0.2, unit: '%' },
    { tag: 'SP_FEO', baseline: 10.8, noise: 0.4, shiftEffect: 0.2, unit: '%' },
    { tag: 'SP_COKE_RATE', baseline: 355, noise: 8, shiftEffect: 5, unit: 'kg/T' },
    { tag: 'SP_WATER_ADD', baseline: 95.2, noise: 3, shiftEffect: 2, unit: 'L/T' },
    { tag: 'SP_BED_DEPTH', baseline: 180, noise: 5, shiftEffect: 3, unit: 'mm' },
    { tag: 'SP_WIND_BOX_1', baseline: 1200, noise: 40, shiftEffect: 20, unit: 'Pa' },
    { tag: 'SP_WIND_BOX_2', baseline: 1150, noise: 35, shiftEffect: 18, unit: 'Pa' },
    { tag: 'SP_WIND_BOX_3', baseline: 1100, noise: 30, shiftEffect: 15, unit: 'Pa' },
    { tag: 'SP_COOLER_TEMP', baseline: 120, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'SP_MIX_MOISTURE', baseline: 6.5, noise: 0.3, shiftEffect: 0.1, unit: '%' },
    { tag: 'SP_BASICITY', baseline: 1.95, noise: 0.05, shiftEffect: 0.02, unit: 'ratio' },
    { tag: 'SP_FAN_SPEED_1', baseline: 1450, noise: 15, shiftEffect: 8, unit: 'rpm' },
    { tag: 'SP_FAN_SPEED_2', baseline: 1420, noise: 12, shiftEffect: 7, unit: 'rpm' },
    { tag: 'SP_PERM_INDEX', baseline: 25.5, noise: 1.5, shiftEffect: 0.8, unit: 'JPU' },
    { tag: 'SP_EXHAUST_TEMP', baseline: 165, noise: 10, shiftEffect: 6, unit: '°C' },
    { tag: 'SP_MnO_CONTENT', baseline: 0.4, noise: 0.05, shiftEffect: 0.02, unit: '%' },
    { tag: 'SP_CaO_CONTENT', baseline: 9.5, noise: 0.3, shiftEffect: 0.1, unit: '%' },
    { tag: 'SP_SiO2_CONTENT', baseline: 5.2, noise: 0.2, shiftEffect: 0.08, unit: '%' },
    { tag: 'SP_Al2O3_CONTENT', baseline: 2.8, noise: 0.15, shiftEffect: 0.06, unit: '%' },
  ],

  // ═══ PELLET PLANT (PP) ═══
  PP: [
    { tag: 'PP_INDURATION_TEMP', baseline: 1250, noise: 12, shiftEffect: 8, unit: '°C' },
    { tag: 'PP_DRY_TEMP', baseline: 220, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'PP_COOL_TEMP', baseline: 85, noise: 5, shiftEffect: 3, unit: '°C' },
    { tag: 'PP_GB_MOIST', baseline: 9.2, noise: 0.3, shiftEffect: 0.15, unit: '%' },
    { tag: 'PP_ORE_CONC', baseline: 92, noise: 0.8, shiftEffect: 0.3, unit: '%' },
    { tag: 'PP_BENTONITE', baseline: 0.8, noise: 0.05, shiftEffect: 0.02, unit: '%' },
    { tag: 'PP_LIMESTONE', baseline: 3.2, noise: 0.15, shiftEffect: 0.05, unit: '%' },
    { tag: 'PP_COKE_BREEZE', baseline: 4.0, noise: 0.2, shiftEffect: 0.1, unit: '%' },
    { tag: 'PP_DISC_SPEED', baseline: 18.5, noise: 0.5, shiftEffect: 0.3, unit: 'rpm' },
    { tag: 'PP_BINDER', baseline: 8.1, noise: 0.3, shiftEffect: 0.15, unit: 'kg/T' },
    { tag: 'PP_FUEL_FLOW', baseline: 128, noise: 5, shiftEffect: 3, unit: 'kg/hr' },
    { tag: 'PP_PRODUCTION', baseline: 96, noise: 5, shiftEffect: 3, unit: 'T/hr' },
    { tag: 'PP_CS', baseline: 265.2, noise: 5, shiftEffect: 2, unit: 'N' },
    { tag: 'PP_POROSITY', baseline: 18.5, noise: 0.8, shiftEffect: 0.3, unit: '%' },
    { tag: 'PP_FEO', baseline: 5.2, noise: 0.3, shiftEffect: 0.1, unit: '%' },
    { tag: 'PP_GRATE_SPEED', baseline: 3.2, noise: 0.15, shiftEffect: 0.08, unit: 'm/min' },
    { tag: 'PP_KILN_TEMP', baseline: 1280, noise: 15, shiftEffect: 10, unit: '°C' },
    { tag: 'PP_GREEN_BALL_SIZE', baseline: 11.5, noise: 0.5, shiftEffect: 0.2, unit: 'mm' },
    { tag: 'PP_DROP_STRENGTH', baseline: 4.2, noise: 0.3, shiftEffect: 0.1, unit: 'drops' },
    { tag: 'PP_SWELLING_INDEX', baseline: 15, noise: 1.5, shiftEffect: 0.5, unit: '%' },
    { tag: 'PP_FIRING_TEMP_Z1', baseline: 1200, noise: 10, shiftEffect: 8, unit: '°C' },
    { tag: 'PP_FIRING_TEMP_Z2', baseline: 1260, noise: 12, shiftEffect: 8, unit: '°C' },
    { tag: 'PP_FIRING_TEMP_Z3', baseline: 1250, noise: 10, shiftEffect: 7, unit: '°C' },
    { tag: 'PP_COOL_AIR_FLOW', baseline: 85000, noise: 3000, shiftEffect: 2000, unit: 'Nm³/hr' },
    { tag: 'PP_EXHAUST_TEMP', baseline: 320, noise: 15, shiftEffect: 8, unit: '°C' },
  ],

  // ═══ COKE OVEN (CO) ═══
  CO: [
    { tag: 'CO_TEMP', baseline: 1125, noise: 15, shiftEffect: 10, unit: '°C' },
    { tag: 'CO_CHG', baseline: 14.2, noise: 0.5, shiftEffect: 0.3, unit: 'T/hr' },
    { tag: 'CO_MOIST', baseline: 9.5, noise: 0.4, shiftEffect: 0.2, unit: '%' },
    { tag: 'CO_HEAT', baseline: 18.5, noise: 0.5, shiftEffect: 0.3, unit: 'hrs' },
    { tag: 'CO_PHCC', baseline: 35, noise: 1.5, shiftEffect: 0.5, unit: '%' },
    { tag: 'CO_HCC', baseline: 30, noise: 1.2, shiftEffect: 0.4, unit: '%' },
    { tag: 'CO_SSCC', baseline: 20, noise: 1.0, shiftEffect: 0.3, unit: '%' },
    { tag: 'CO_SCC', baseline: 10, noise: 0.6, shiftEffect: 0.2, unit: '%' },
    { tag: 'CO_BLEND', baseline: 45.2, noise: 1.5, shiftEffect: 0.5, unit: 'HCC%' },
    { tag: 'CO_AIR', baseline: 1850, noise: 50, shiftEffect: 30, unit: 'Nm³/min' },
    { tag: 'CO_TGR', baseline: 32.5, noise: 2, shiftEffect: 1, unit: '%' },
    { tag: 'CO_PRODUCTION', baseline: 171, noise: 8, shiftEffect: 5, unit: 'T/hr' },
    { tag: 'CO_CSR', baseline: 67.2, noise: 1.0, shiftEffect: 0.3, unit: '%' },
    { tag: 'CO_M40', baseline: 84.8, noise: 0.8, shiftEffect: 0.3, unit: '%' },
    { tag: 'CO_CRI', baseline: 25.8, noise: 0.5, shiftEffect: 0.2, unit: '%' },
    { tag: 'CO_PUSHRATE', baseline: 2.83, noise: 0.15, shiftEffect: 0.08, unit: 'pushes/hr' },
    { tag: 'CO_WALL_TEMP_1', baseline: 1150, noise: 20, shiftEffect: 12, unit: '°C' },
    { tag: 'CO_WALL_TEMP_2', baseline: 1140, noise: 18, shiftEffect: 10, unit: '°C' },
    { tag: 'CO_CENTER_TEMP', baseline: 980, noise: 25, shiftEffect: 15, unit: '°C' },
    { tag: 'CO_GAS_VOLUME', baseline: 18500, noise: 800, shiftEffect: 400, unit: 'Nm³/hr' },
    { tag: 'CO_STAMPING_PRESS', baseline: 180, noise: 5, shiftEffect: 3, unit: 'bar' },
    { tag: 'CO_BULK_DENSITY', baseline: 0.82, noise: 0.02, shiftEffect: 0.01, unit: 'T/m³' },
    { tag: 'CO_VM_CONTENT', baseline: 1.2, noise: 0.15, shiftEffect: 0.05, unit: '%' },
    { tag: 'CO_ASH_CONTENT', baseline: 12.5, noise: 0.5, shiftEffect: 0.2, unit: '%' },
    { tag: 'CO_SULPHUR', baseline: 0.65, noise: 0.05, shiftEffect: 0.02, unit: '%' },
  ],

  // ═══ BLAST FURNACE (BF) ═══
  BF: [
    { tag: 'BF_PRESSURE', baseline: 4.0, noise: 0.15, shiftEffect: 0.08, unit: 'bar' },
    { tag: 'BF_TEMP', baseline: 1498, noise: 15, shiftEffect: 10, unit: '°C' },
    { tag: 'BF_RAFT', baseline: 2060, noise: 30, shiftEffect: 20, unit: '°C' },
    { tag: 'BF_GAS_UTIL', baseline: 48.8, noise: 1.0, shiftEffect: 0.5, unit: '%' },
    { tag: 'BF_PERM', baseline: 8.2, noise: 0.4, shiftEffect: 0.2, unit: 'index' },
    { tag: 'BF_TGT', baseline: 165, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'BF_SINTER_FE', baseline: 64.2, noise: 0.5, shiftEffect: 0.2, unit: '%' },
    { tag: 'BF_AL2O3', baseline: 3.1, noise: 0.15, shiftEffect: 0.05, unit: '%' },
    { tag: 'BF_SIO2', baseline: 5.8, noise: 0.2, shiftEffect: 0.08, unit: '%' },
    { tag: 'BF_MOIST', baseline: 7.0, noise: 0.3, shiftEffect: 0.15, unit: '%' },
    { tag: 'BF_AG_RATIO', baseline: 1.09, noise: 0.03, shiftEffect: 0.015, unit: 'ratio' },
    { tag: 'BF_BLAST_VOL', baseline: 3950, noise: 80, shiftEffect: 50, unit: 'Nm³/min' },
    { tag: 'BF_O2_ENR', baseline: 4.8, noise: 0.3, shiftEffect: 0.15, unit: '%' },
    { tag: 'BF_PCI', baseline: 174, noise: 5, shiftEffect: 3, unit: 'kg/THM' },
    { tag: 'BF_FLUX', baseline: 38, noise: 2, shiftEffect: 1.2, unit: 'T/hr' },
    { tag: 'BF_MOISTURE', baseline: 14.5, noise: 1.0, shiftEffect: 0.5, unit: 'g/Nm³' },
    { tag: 'BF_HM_PROD', baseline: 272, noise: 12, shiftEffect: 8, unit: 'T/hr' },
    { tag: 'BF_SI', baseline: 0.42, noise: 0.04, shiftEffect: 0.02, unit: '%' },
    { tag: 'BF_S', baseline: 0.028, noise: 0.004, shiftEffect: 0.002, unit: '%' },
    { tag: 'BF_SLAG', baseline: 134, noise: 6, shiftEffect: 4, unit: 'T/hr' },
    { tag: 'BF_GAS', baseline: 624500, noise: 15000, shiftEffect: 8000, unit: 'Nm³/hr' },
    { tag: 'BF_COKE_RATE', baseline: 345, noise: 6, shiftEffect: 3, unit: 'kg/THM' },
    { tag: 'BF_FUEL_RATE', baseline: 498, noise: 8, shiftEffect: 5, unit: 'kg/THM' },
    { tag: 'BF_SLAG_BASICITY', baseline: 1.08, noise: 0.03, shiftEffect: 0.015, unit: 'ratio' },
    { tag: 'BF_SHAFT_TEMP_1', baseline: 450, noise: 20, shiftEffect: 12, unit: '°C' },
    { tag: 'BF_SHAFT_TEMP_2', baseline: 520, noise: 25, shiftEffect: 15, unit: '°C' },
    { tag: 'BF_SHAFT_TEMP_3', baseline: 380, noise: 18, shiftEffect: 10, unit: '°C' },
    { tag: 'BF_BOSH_TEMP', baseline: 1450, noise: 20, shiftEffect: 12, unit: '°C' },
    { tag: 'BF_HEARTH_TEMP', baseline: 1520, noise: 15, shiftEffect: 8, unit: '°C' },
    { tag: 'BF_STAVE_TEMP_1', baseline: 85, noise: 5, shiftEffect: 3, unit: '°C' },
    { tag: 'BF_STAVE_TEMP_2', baseline: 92, noise: 6, shiftEffect: 3, unit: '°C' },
    { tag: 'BF_TUYERE_TEMP_1', baseline: 1180, noise: 20, shiftEffect: 12, unit: '°C' },
    { tag: 'BF_TUYERE_TEMP_2', baseline: 1195, noise: 18, shiftEffect: 10, unit: '°C' },
    { tag: 'BF_TOP_PRESS', baseline: 2.2, noise: 0.1, shiftEffect: 0.05, unit: 'bar' },
    { tag: 'BF_DELTA_P', baseline: 1.8, noise: 0.08, shiftEffect: 0.04, unit: 'bar' },
    { tag: 'BF_CO_PCT', baseline: 22.5, noise: 0.8, shiftEffect: 0.4, unit: '%' },
    { tag: 'BF_CO2_PCT', baseline: 21.2, noise: 0.7, shiftEffect: 0.35, unit: '%' },
    { tag: 'BF_H2_PCT', baseline: 4.5, noise: 0.3, shiftEffect: 0.15, unit: '%' },
    { tag: 'BF_ETA_CO', baseline: 48.5, noise: 1.2, shiftEffect: 0.6, unit: '%' },
    { tag: 'BF_HM_MN', baseline: 0.35, noise: 0.03, shiftEffect: 0.015, unit: '%' },
    { tag: 'BF_HM_P', baseline: 0.065, noise: 0.008, shiftEffect: 0.004, unit: '%' },
    { tag: 'BF_HM_C', baseline: 4.2, noise: 0.1, shiftEffect: 0.05, unit: '%' },
    { tag: 'BF_BURDEN_SEQ', baseline: 0.5, noise: 0.5, shiftEffect: 0, unit: 'COOO/COCO' },
    { tag: 'BF_TAP_INTERVAL', baseline: 118, noise: 8, shiftEffect: 5, unit: 'min' },
    { tag: 'BF_COOLING_WATER', baseline: 35, noise: 2, shiftEffect: 1.2, unit: '°C' },
    { tag: 'BF_SINTER_RATIO', baseline: 68, noise: 2, shiftEffect: 1, unit: '%' },
    { tag: 'BF_PELLET_RATIO', baseline: 22, noise: 1.5, shiftEffect: 0.8, unit: '%' },
    { tag: 'BF_LUMP_RATIO', baseline: 10, noise: 1, shiftEffect: 0.5, unit: '%' },
    { tag: 'BF_CSR', baseline: 66, noise: 1.0, shiftEffect: 0.4, unit: '%' },
    { tag: 'BF_CRI', baseline: 25.5, noise: 0.6, shiftEffect: 0.25, unit: '%' },
  ],

  // ═══ BOF ═══
  BOF: [
    { tag: 'BOF_O2_FLOW', baseline: 850, noise: 30, shiftEffect: 20, unit: 'Nm³/min' },
    { tag: 'BOF_LANCE_HEIGHT', baseline: 1.8, noise: 0.15, shiftEffect: 0.08, unit: 'm' },
    { tag: 'BOF_BATH_TEMP', baseline: 1650, noise: 20, shiftEffect: 12, unit: '°C' },
    { tag: 'BOF_CARBON', baseline: 0.045, noise: 0.008, shiftEffect: 0.003, unit: '%' },
    { tag: 'BOF_PHOSPHORUS', baseline: 0.012, noise: 0.003, shiftEffect: 0.001, unit: '%' },
    { tag: 'BOF_HM_CHARGE', baseline: 165, noise: 5, shiftEffect: 3, unit: 'T/heat' },
    { tag: 'BOF_SCRAP_CHARGE', baseline: 18, noise: 2, shiftEffect: 1, unit: 'T/heat' },
    { tag: 'BOF_FLUX_LIME', baseline: 6.5, noise: 0.5, shiftEffect: 0.3, unit: 'T/heat' },
    { tag: 'BOF_FLUX_DOLO', baseline: 2.2, noise: 0.3, shiftEffect: 0.15, unit: 'T/heat' },
    { tag: 'BOF_TAP_TEMP', baseline: 1680, noise: 15, shiftEffect: 8, unit: '°C' },
    { tag: 'BOF_TAP_C', baseline: 0.04, noise: 0.005, shiftEffect: 0.002, unit: '%' },
    { tag: 'BOF_TAP_MN', baseline: 0.15, noise: 0.02, shiftEffect: 0.008, unit: '%' },
    { tag: 'BOF_TAP_S', baseline: 0.015, noise: 0.003, shiftEffect: 0.001, unit: '%' },
    { tag: 'BOF_TAP_P', baseline: 0.01, noise: 0.002, shiftEffect: 0.001, unit: '%' },
    { tag: 'BOF_SLAG_FEO', baseline: 18.5, noise: 1.5, shiftEffect: 0.8, unit: '%' },
    { tag: 'BOF_SLAG_BASICITY', baseline: 3.5, noise: 0.2, shiftEffect: 0.1, unit: 'ratio' },
    { tag: 'BOF_OFF_GAS_CO', baseline: 65, noise: 5, shiftEffect: 3, unit: '%' },
    { tag: 'BOF_OFF_GAS_CO2', baseline: 18, noise: 3, shiftEffect: 1.5, unit: '%' },
    { tag: 'BOF_BLOW_TIME', baseline: 16, noise: 1.5, shiftEffect: 0.8, unit: 'min' },
    { tag: 'BOF_TTT', baseline: 42, noise: 3, shiftEffect: 2, unit: 'min' },
    { tag: 'BOF_HEATS_PER_DAY', baseline: 34, noise: 2, shiftEffect: 1.5, unit: 'heats' },
    { tag: 'BOF_PRODUCTION', baseline: 258, noise: 10, shiftEffect: 6, unit: 'T/hr' },
    { tag: 'BOF_YIELD', baseline: 91.5, noise: 1.0, shiftEffect: 0.5, unit: '%' },
    { tag: 'BOF_LINING_LIFE', baseline: 4200, noise: 50, shiftEffect: 0, unit: 'heats' },
    { tag: 'BOF_SUBLANCE_TEMP', baseline: 1665, noise: 12, shiftEffect: 6, unit: '°C' },
  ],

  // ═══ LADLE FURNACE (LF) ═══
  LF: [
    { tag: 'LF_ARC_POWER', baseline: 28, noise: 2, shiftEffect: 1.2, unit: 'MW' },
    { tag: 'LF_BATH_TEMP', baseline: 1600, noise: 12, shiftEffect: 8, unit: '°C' },
    { tag: 'LF_ARGON_FLOW', baseline: 280, noise: 20, shiftEffect: 12, unit: 'NL/min' },
    { tag: 'LF_HEATING_RATE', baseline: 4.5, noise: 0.3, shiftEffect: 0.15, unit: '°C/min' },
    { tag: 'LF_CARBON', baseline: 0.08, noise: 0.01, shiftEffect: 0.004, unit: '%' },
    { tag: 'LF_MANGANESE', baseline: 1.2, noise: 0.08, shiftEffect: 0.03, unit: '%' },
    { tag: 'LF_SILICON', baseline: 0.25, noise: 0.03, shiftEffect: 0.01, unit: '%' },
    { tag: 'LF_SULPHUR', baseline: 0.008, noise: 0.002, shiftEffect: 0.001, unit: '%' },
    { tag: 'LF_ALLOY_ADD_MN', baseline: 3.5, noise: 0.4, shiftEffect: 0.2, unit: 'kg/T' },
    { tag: 'LF_ALLOY_ADD_SI', baseline: 1.8, noise: 0.2, shiftEffect: 0.1, unit: 'kg/T' },
    { tag: 'LF_FLUX_ADD', baseline: 2.5, noise: 0.3, shiftEffect: 0.15, unit: 'kg/T' },
    { tag: 'LF_SLAG_HEIGHT', baseline: 120, noise: 10, shiftEffect: 5, unit: 'mm' },
    { tag: 'LF_TREATMENT_TIME', baseline: 35, noise: 3, shiftEffect: 2, unit: 'min' },
    { tag: 'LF_TAP_TEMP', baseline: 1580, noise: 10, shiftEffect: 6, unit: '°C' },
    { tag: 'LF_TOTAL_O2', baseline: 22, noise: 3, shiftEffect: 1.5, unit: 'ppm' },
    { tag: 'LF_N_PICKUP', baseline: 5, noise: 1.5, shiftEffect: 0.8, unit: 'ppm' },
    { tag: 'LF_HEATS_PER_DAY', baseline: 34, noise: 2, shiftEffect: 1.2, unit: 'heats' },
    { tag: 'LF_ELECTRODE_CONS', baseline: 0.8, noise: 0.1, shiftEffect: 0.05, unit: 'kg/T' },
    { tag: 'LF_ENERGY_CONS', baseline: 32, noise: 2, shiftEffect: 1.2, unit: 'kWh/T' },
    { tag: 'LF_PRODUCTION', baseline: 258, noise: 10, shiftEffect: 6, unit: 'T/hr' },
  ],

  // ═══ CONTINUOUS CASTING (CC) ═══
  CC: [
    { tag: 'CC_CASTING_SPEED', baseline: 1.2, noise: 0.08, shiftEffect: 0.04, unit: 'm/min' },
    { tag: 'CC_MOLD_LEVEL', baseline: 0, noise: 3, shiftEffect: 1.5, unit: 'mm' },
    { tag: 'CC_SUPERHEAT', baseline: 25, noise: 3, shiftEffect: 1.5, unit: '°C' },
    { tag: 'CC_TUNDISH_TEMP', baseline: 1545, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'CC_TUNDISH_LEVEL', baseline: 750, noise: 30, shiftEffect: 15, unit: 'mm' },
    { tag: 'CC_MOLD_WATER_FLOW', baseline: 3800, noise: 100, shiftEffect: 50, unit: 'L/min' },
    { tag: 'CC_MOLD_WATER_DT', baseline: 8.5, noise: 0.5, shiftEffect: 0.3, unit: '°C' },
    { tag: 'CC_SEC_COOL_Z1', baseline: 120, noise: 8, shiftEffect: 5, unit: 'L/min' },
    { tag: 'CC_SEC_COOL_Z2', baseline: 95, noise: 6, shiftEffect: 4, unit: 'L/min' },
    { tag: 'CC_SEC_COOL_Z3', baseline: 75, noise: 5, shiftEffect: 3, unit: 'L/min' },
    { tag: 'CC_SLAB_WIDTH', baseline: 1250, noise: 2, shiftEffect: 0, unit: 'mm' },
    { tag: 'CC_SLAB_THICKNESS', baseline: 230, noise: 1, shiftEffect: 0, unit: 'mm' },
    { tag: 'CC_SURFACE_TEMP', baseline: 950, noise: 20, shiftEffect: 12, unit: '°C' },
    { tag: 'CC_BREAKOUT_RISK', baseline: 0.02, noise: 0.01, shiftEffect: 0.005, unit: 'prob' },
    { tag: 'CC_STRAND_1_SPEED', baseline: 1.18, noise: 0.05, shiftEffect: 0.03, unit: 'm/min' },
    { tag: 'CC_STRAND_2_SPEED', baseline: 1.22, noise: 0.05, shiftEffect: 0.03, unit: 'm/min' },
    { tag: 'CC_MOLD_FLUX_CONS', baseline: 0.45, noise: 0.04, shiftEffect: 0.02, unit: 'kg/T' },
    { tag: 'CC_SEN_LIFE', baseline: 12, noise: 1, shiftEffect: 0, unit: 'heats' },
    { tag: 'CC_PRODUCTION', baseline: 252, noise: 10, shiftEffect: 6, unit: 'T/hr' },
    { tag: 'CC_YIELD', baseline: 98.5, noise: 0.3, shiftEffect: 0.15, unit: '%' },
    { tag: 'CC_DEFECT_RATE', baseline: 1.2, noise: 0.3, shiftEffect: 0.15, unit: '%' },
    { tag: 'CC_OSCILLATION_FREQ', baseline: 120, noise: 5, shiftEffect: 2, unit: 'cpm' },
    { tag: 'CC_EMS_CURRENT', baseline: 450, noise: 15, shiftEffect: 8, unit: 'A' },
  ],

  // ═══ HOT ROLLING MILL (HRM) ═══
  HRM: [
    { tag: 'HRM_REHEAT_TEMP', baseline: 1220, noise: 15, shiftEffect: 10, unit: '°C' },
    { tag: 'HRM_DISCHARGE_TEMP', baseline: 1180, noise: 10, shiftEffect: 6, unit: '°C' },
    { tag: 'HRM_ROUGHING_TEMP', baseline: 1050, noise: 12, shiftEffect: 8, unit: '°C' },
    { tag: 'HRM_FRT', baseline: 870, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'HRM_CT', baseline: 620, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'HRM_STRIP_SPEED', baseline: 12.5, noise: 0.8, shiftEffect: 0.5, unit: 'm/s' },
    { tag: 'HRM_THICKNESS', baseline: 3.2, noise: 0.02, shiftEffect: 0.01, unit: 'mm' },
    { tag: 'HRM_WIDTH', baseline: 1250, noise: 1, shiftEffect: 0, unit: 'mm' },
    { tag: 'HRM_FLATNESS', baseline: 12, noise: 3, shiftEffect: 1.5, unit: 'IU' },
    { tag: 'HRM_CROWN', baseline: 35, noise: 3, shiftEffect: 1.5, unit: 'μm' },
    { tag: 'HRM_FORCE_F1', baseline: 22000, noise: 1000, shiftEffect: 600, unit: 'kN' },
    { tag: 'HRM_FORCE_F2', baseline: 20000, noise: 900, shiftEffect: 500, unit: 'kN' },
    { tag: 'HRM_FORCE_F3', baseline: 18500, noise: 800, shiftEffect: 450, unit: 'kN' },
    { tag: 'HRM_FORCE_F4', baseline: 16000, noise: 700, shiftEffect: 400, unit: 'kN' },
    { tag: 'HRM_FORCE_F5', baseline: 14000, noise: 600, shiftEffect: 350, unit: 'kN' },
    { tag: 'HRM_DESCALER_PRESS', baseline: 180, noise: 10, shiftEffect: 5, unit: 'bar' },
    { tag: 'HRM_ROT_FLOW', baseline: 12000, noise: 500, shiftEffect: 300, unit: 'L/min' },
    { tag: 'HRM_SCALE_THICKNESS', baseline: 8, noise: 1.5, shiftEffect: 0.8, unit: 'μm' },
    { tag: 'HRM_PRODUCTION', baseline: 126, noise: 8, shiftEffect: 5, unit: 'T/hr' },
    { tag: 'HRM_YIELD', baseline: 97.8, noise: 0.4, shiftEffect: 0.2, unit: '%' },
    { tag: 'HRM_COBBLE_RISK', baseline: 0.01, noise: 0.005, shiftEffect: 0.003, unit: 'prob' },
    { tag: 'HRM_FUEL_CONS', baseline: 1.15, noise: 0.08, shiftEffect: 0.04, unit: 'GJ/T' },
    { tag: 'HRM_ROLL_WEAR', baseline: 0.12, noise: 0.02, shiftEffect: 0.01, unit: 'mm/campaign' },
    { tag: 'HRM_SIGMA_Y', baseline: 350, noise: 12, shiftEffect: 5, unit: 'MPa' },
    { tag: 'HRM_UTS', baseline: 450, noise: 15, shiftEffect: 6, unit: 'MPa' },
  ],

  // ═══ COLD ROLLING MILL (CRM) ═══
  CRM: [
    { tag: 'CRM_ENTRY_THICKNESS', baseline: 3.2, noise: 0.02, shiftEffect: 0.01, unit: 'mm' },
    { tag: 'CRM_EXIT_THICKNESS', baseline: 0.8, noise: 0.005, shiftEffect: 0.002, unit: 'mm' },
    { tag: 'CRM_REDUCTION', baseline: 75, noise: 1.5, shiftEffect: 0.8, unit: '%' },
    { tag: 'CRM_STRIP_SPEED', baseline: 18, noise: 1.2, shiftEffect: 0.6, unit: 'm/s' },
    { tag: 'CRM_TENSION', baseline: 180, noise: 10, shiftEffect: 5, unit: 'kN' },
    { tag: 'CRM_FORCE_S1', baseline: 12000, noise: 600, shiftEffect: 350, unit: 'kN' },
    { tag: 'CRM_FORCE_S2', baseline: 10500, noise: 500, shiftEffect: 300, unit: 'kN' },
    { tag: 'CRM_FORCE_S3', baseline: 9000, noise: 450, shiftEffect: 250, unit: 'kN' },
    { tag: 'CRM_EMULSION_TEMP', baseline: 52, noise: 2, shiftEffect: 1, unit: '°C' },
    { tag: 'CRM_EMULSION_CONC', baseline: 3.5, noise: 0.2, shiftEffect: 0.1, unit: '%' },
    { tag: 'CRM_ANNEAL_TEMP', baseline: 720, noise: 8, shiftEffect: 5, unit: '°C' },
    { tag: 'CRM_ANNEAL_TIME', baseline: 45, noise: 3, shiftEffect: 2, unit: 'sec' },
    { tag: 'CRM_SKIN_PASS_EXT', baseline: 1.2, noise: 0.15, shiftEffect: 0.08, unit: '%' },
    { tag: 'CRM_COATING_WEIGHT', baseline: 60, noise: 2, shiftEffect: 1, unit: 'g/m²' },
    { tag: 'CRM_ZINC_POT_TEMP', baseline: 460, noise: 3, shiftEffect: 1.5, unit: '°C' },
    { tag: 'CRM_AIR_KNIFE_PRESS', baseline: 45, noise: 2, shiftEffect: 1, unit: 'kPa' },
    { tag: 'CRM_FLATNESS', baseline: 5, noise: 1.5, shiftEffect: 0.8, unit: 'IU' },
    { tag: 'CRM_ROUGHNESS', baseline: 1.2, noise: 0.15, shiftEffect: 0.08, unit: 'μm' },
    { tag: 'CRM_PRODUCTION', baseline: 126, noise: 8, shiftEffect: 5, unit: 'T/hr' },
    { tag: 'CRM_YIELD', baseline: 96.5, noise: 0.5, shiftEffect: 0.25, unit: '%' },
    { tag: 'CRM_STRIP_BREAK_RISK', baseline: 0.008, noise: 0.004, shiftEffect: 0.002, unit: 'prob' },
    { tag: 'CRM_SURFACE_DEFECT', baseline: 0.5, noise: 0.15, shiftEffect: 0.08, unit: '%' },
    { tag: 'CRM_R_VALUE', baseline: 1.65, noise: 0.06, shiftEffect: 0.03, unit: 'ratio' },
    { tag: 'CRM_N_VALUE', baseline: 0.21, noise: 0.008, shiftEffect: 0.004, unit: 'ratio' },
    { tag: 'CRM_PICKLE_ACID_CONC', baseline: 85, noise: 3, shiftEffect: 1.5, unit: 'g/L' },
  ],
};

// Generate all tags for an equipment area
export const generateEquipmentTags = (areaId) => {
  const tagDefs = EQUIPMENT_TAGS[areaId];
  if (!tagDefs) return new Map();

  const tagMap = new Map();
  tagDefs.forEach(def => {
    tagMap.set(def.tag, generateTimeSeries({
      baseline: def.baseline,
      noise: def.noise,
      shiftEffect: def.shiftEffect,
      points: 144, // last 24 hours (10-min intervals)
    }));
  });
  return tagMap;
};

// Get tag definitions for an equipment area (metadata only)
export const getTagDefinitions = (areaId) => {
  return EQUIPMENT_TAGS[areaId] || [];
};

// Get tag count for an equipment area
export const getTagCount = (areaId) => {
  return (EQUIPMENT_TAGS[areaId] || []).length;
};
