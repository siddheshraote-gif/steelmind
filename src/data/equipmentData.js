/**
 * Equipment Groups Data for AISL 4 MTPA Steel Plant
 * 9 major equipment groups following value chain order:
 * SP(1) → PP(2) → CO(3) → BF(4) → BOF(5) → LF(6) → CC(7) → HRM(8) → CRM(9)
 */

// Trend generator
const generateTrend = (baseline, variance = 2, points = 7) => {
  const trend = [];
  let value = baseline;
  for (let i = 0; i < points; i++) {
    value += (Math.random() - 0.5) * variance;
    trend.push(Math.max(value, baseline - variance * 2));
  }
  return trend;
};

const getStatus = (value, target, isLowerBetter = false) => {
  const tolerance = target * 0.05;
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

// ─── 1. Sinter Plant ───────────────────────────────────────────────
const sinterPlant = {
  id: 'SP',
  name: 'Sinter Plant',
  shortName: 'SP',
  icon: 'factory',
  order: 1,
  status: 'operating',
  kpis: {
    production: {
      value: 7100,
      unit: 'T/day',
      target: 7100,
      trend: generateTrend(7100, 200),
    },
    conversionCost: {
      value: 8200,
      unit: '₹/T',
      target: 8000,
      trend: generateTrend(8200, 150),
    },
    quality: {
      value: 26.2,
      unit: 'RDI %',
      target: 26,
      trend: generateTrend(26.2, 0.5),
    },
    reliability: {
      value: 94.8,
      unit: '%',
      target: 96,
      trend: generateTrend(94.8, 1.2),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Iron Ore Fines', tag: 'SP_ORE_FINES', value: 65.0, unit: '%', target: 65, min: 62, max: 68, status: 'green' },
    { name: 'Coke Breeze', tag: 'SP_COKE_BREEZE', value: 5.0, unit: '%', target: 5, min: 4, max: 6, status: 'green' },
    { name: 'Limestone', tag: 'SP_LIMESTONE', value: 12.0, unit: '%', target: 12, min: 11, max: 13, status: 'green' },
    { name: 'Dolomite', tag: 'SP_DOLOMITE', value: 8.0, unit: '%', target: 8, min: 7, max: 9, status: 'green' },
    { name: 'Return Fines', tag: 'SP_RETURN_FINES', value: 10.0, unit: '%', target: 10, min: 8, max: 12, status: 'green' },
  ],
  processParams: [
    { name: 'Bed Height', tag: 'SP_BED_HEIGHT', value: 45.0, unit: 'mm', target: 45, min: 42, max: 48, status: 'green' },
    { name: 'Suction', tag: 'SP_SUCTION', value: 1850, unit: 'Pa', target: 1900, min: 1700, max: 2000, status: 'amber' },
    { name: 'Ignition Temperature', tag: 'SP_IGN_TEMP', value: 1095, unit: '°C', target: 1100, min: 1080, max: 1120, status: 'amber' },
    { name: 'Strand Speed', tag: 'SP_STRAND_SPEED', value: 2.45, unit: 'm/min', target: 2.5, min: 2.2, max: 2.7, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Coke Breeze Rate', tag: 'SP_COKE_RATE', value: 355, unit: 'kg/T', target: 350, min: 330, max: 370, status: 'amber' },
    { name: 'Water Addition', tag: 'SP_WATER_ADD', value: 95.2, unit: 'L/T', target: 90, min: 85, max: 100, status: 'amber' },
    { name: 'Bed Depth', tag: 'SP_BED_DEPTH', value: 180, unit: 'mm', target: 185, min: 170, max: 200, status: 'amber' },
  ],
  outputParams: [
    { name: 'Sinter Production', tag: 'SP_PRODUCTION', value: 7100, unit: 'T/day', target: 7100, min: 6500, max: 7400, status: 'green' },
    { name: 'Tumble Index', tag: 'SP_TI', value: 68.5, unit: '%', target: 69, min: 67, max: 72, status: 'amber' },
    { name: 'RDI (Reduction Degradation Index)', tag: 'SP_RDI', value: 26.2, unit: '%', target: 26, min: 25, max: 28, status: 'amber' },
    { name: 'FeO Content', tag: 'SP_FEO', value: 10.8, unit: '%', target: 11, min: 10, max: 12, status: 'amber' },
    { name: 'Return Fines Rate', tag: 'SP_RETURN_RATE', value: 9.8, unit: '%', target: 10, min: 8, max: 12, status: 'amber' },
  ],
};

// ─── 2. Pellet Plant ────────────────────────────────────────────────
const pelletPlant = {
  id: 'PP',
  name: 'Pellet Plant',
  shortName: 'PP',
  icon: 'circle',
  order: 2,
  status: 'operating',
  kpis: {
    production: {
      value: 2300,
      unit: 'T/day',
      target: 2300,
      trend: generateTrend(2300, 100),
    },
    conversionCost: {
      value: 6800,
      unit: '₹/T',
      target: 6600,
      trend: generateTrend(6800, 120),
    },
    quality: {
      value: 265.2,
      unit: 'CS N',
      target: 265,
      trend: generateTrend(265.2, 2),
    },
    reliability: {
      value: 93.2,
      unit: '%',
      target: 95,
      trend: generateTrend(93.2, 1.5),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Iron Ore Concentrate', tag: 'PP_ORE_CONC', value: 92.0, unit: '%', target: 92, min: 90, max: 94, status: 'green' },
    { name: 'Bentonite', tag: 'PP_BENTONITE', value: 0.8, unit: '%', target: 0.8, min: 0.7, max: 1.0, status: 'green' },
    { name: 'Limestone', tag: 'PP_LIMESTONE', value: 3.2, unit: '%', target: 3.2, min: 3.0, max: 3.5, status: 'green' },
    { name: 'Coke Breeze', tag: 'PP_COKE_BREEZE', value: 4.0, unit: '%', target: 4, min: 3.5, max: 4.5, status: 'green' },
  ],
  processParams: [
    { name: 'Induration Temperature', tag: 'PP_INDURATION_TEMP', value: 1250, unit: '°C', target: 1260, min: 1230, max: 1280, status: 'amber' },
    { name: 'Drying Zone Temperature', tag: 'PP_DRY_TEMP', value: 220, unit: '°C', target: 225, min: 210, max: 240, status: 'amber' },
    { name: 'Cooling Zone Temperature', tag: 'PP_COOL_TEMP', value: 85, unit: '°C', target: 80, min: 70, max: 100, status: 'amber' },
    { name: 'Green Ball Moisture', tag: 'PP_GB_MOIST', value: 9.2, unit: '%', target: 9, min: 8.5, max: 9.5, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Disc Speed', tag: 'PP_DISC_SPEED', value: 18.5, unit: 'rpm', target: 18, min: 17, max: 20, status: 'amber' },
    { name: 'Binder Dosage', tag: 'PP_BINDER', value: 8.1, unit: 'kg/T', target: 8, min: 7.5, max: 8.5, status: 'amber' },
    { name: 'Fuel Flow Rate', tag: 'PP_FUEL_FLOW', value: 128, unit: 'kg/hr', target: 125, min: 120, max: 135, status: 'amber' },
  ],
  outputParams: [
    { name: 'Pellet Production', tag: 'PP_PRODUCTION', value: 2300, unit: 'T/day', target: 2300, min: 2100, max: 2500, status: 'green' },
    { name: 'Compression Strength', tag: 'PP_CS', value: 265.2, unit: 'N', target: 265, min: 260, max: 270, status: 'amber' },
    { name: 'Porosity', tag: 'PP_POROSITY', value: 18.5, unit: '%', target: 18, min: 17, max: 20, status: 'amber' },
    { name: 'FeO Content', tag: 'PP_FEO', value: 5.2, unit: '%', target: 5, min: 4.8, max: 5.5, status: 'amber' },
  ],
};

// ─── 3. Coke Oven ──────────────────────────────────────────────────
const cokeOven = {
  id: 'CO',
  name: 'Coke Oven',
  shortName: 'CO',
  icon: 'flame',
  order: 3,
  status: 'operating',
  kpis: {
    production: {
      value: 4100,
      unit: 'T/day',
      target: 4200,
      trend: generateTrend(4100, 80),
    },
    pushRate: {
      value: 68,
      unit: 'pushes/day',
      target: 70,
      trend: generateTrend(68, 2),
    },
    ovenAvailability: {
      value: 91.5,
      unit: '%',
      target: 94,
      trend: generateTrend(91.5, 1),
    },
    conversionCost: {
      value: 20000,
      unit: '₹/T',
      target: 19500,
      trend: generateTrend(20000, 400),
    },
    energyCost: {
      value: 4200,
      unit: '₹/T',
      target: 4000,
      trend: generateTrend(4200, 100),
    },
    coalBlendCost: {
      value: 12500,
      unit: '₹/T',
      target: 12000,
      trend: generateTrend(12500, 200),
    },
    csr: {
      value: 67.2,
      unit: '%',
      target: 67,
      trend: generateTrend(67.2, 0.8),
    },
    m40: {
      value: 84.8,
      unit: '%',
      target: 85.5,
      trend: generateTrend(84.8, 0.5),
    },
    cri: {
      value: 25.8,
      unit: '%',
      target: 25.5,
      trend: generateTrend(25.8, 0.3),
    },
    reliability: {
      value: 92.5,
      unit: '%',
      target: 95,
      trend: generateTrend(92.5, 1.5),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Prime Hard Coking Coal', tag: 'CO_PHCC', value: 35.0, unit: '%', target: 35, min: 30, max: 40, status: 'green' },
    { name: 'Hard Coking Coal', tag: 'CO_HCC', value: 30.0, unit: '%', target: 28, min: 25, max: 35, status: 'green' },
    { name: 'Semi-Soft Coking Coal', tag: 'CO_SSCC', value: 20.0, unit: '%', target: 22, min: 18, max: 25, status: 'amber' },
    { name: 'Soft Coking Coal', tag: 'CO_SCC', value: 10.0, unit: '%', target: 10, min: 8, max: 12, status: 'green' },
    { name: 'Anthracite', tag: 'CO_ANTH', value: 5.0, unit: '%', target: 5, min: 3, max: 7, status: 'green' },
  ],
  processParams: [
    { name: 'Oven Temperature', tag: 'CO_TEMP', value: 1125, unit: '°C', target: 1130, min: 1100, max: 1150, status: 'amber' },
    { name: 'Charging Rate', tag: 'CO_CHG', value: 14.2, unit: 'T/hr', target: 14.5, min: 13, max: 16, status: 'amber' },
    { name: 'Coal Moisture', tag: 'CO_MOIST', value: 9.5, unit: '%', target: 10, min: 8, max: 11, status: 'green' },
    { name: 'Heating Time', tag: 'CO_HEAT', value: 18.5, unit: 'hrs', target: 18, min: 17, max: 20, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Coal Blend Ratio', tag: 'CO_BLEND', value: 45.2, unit: 'HCC%', target: 45, min: 40, max: 50, status: 'green' },
    { name: 'Charging Pattern', tag: 'CO_PATTERN', value: 8, unit: 'hours', target: 8, min: 6, max: 10, status: 'green' },
    { name: 'Oven Air Flow', tag: 'CO_AIR', value: 1850, unit: 'Nm\u00B3/min', target: 1900, min: 1700, max: 2100, status: 'amber' },
    { name: 'Top Gas Recirculation', tag: 'CO_TGR', value: 32.5, unit: '%', target: 35, min: 25, max: 40, status: 'amber' },
  ],
  outputParams: [
    { name: 'Coke Production', tag: 'CO_PRODUCTION', value: 4100, unit: 'T/day', target: 4200, min: 3800, max: 4400, status: 'amber' },
    { name: 'Oven Push Rate', tag: 'CO_PUSHRATE', value: 68, unit: 'pushes/day', target: 70, min: 65, max: 75, status: 'amber' },
    { name: 'Battery Availability', tag: 'CO_AVAILABILITY', value: 91.5, unit: '%', target: 94, min: 85, max: 100, status: 'amber' },
    { name: 'Total Coke Making Cost', tag: 'CO_CONVERSION_COST', value: 20000, unit: '₹/T', target: 19500, min: 18000, max: 22000, status: 'red' },
    { name: 'Coke Making Energy Cost', tag: 'CO_ENERGY_COST', value: 4200, unit: '₹/T', target: 4000, min: 3500, max: 4500, status: 'red' },
    { name: 'Coal Blend Procurement Cost', tag: 'CO_COAL_BLEND_COST', value: 12500, unit: '₹/T', target: 12000, min: 11000, max: 13500, status: 'red' },
    { name: 'CSR (Coke Strength Reaction)', tag: 'CO_CSR', value: 67.2, unit: '%', target: 67, min: 65, max: 70, status: 'green' },
    { name: 'M40 (Large Coke %)', tag: 'CO_M40', value: 84.8, unit: '%', target: 85.5, min: 83, max: 88, status: 'amber' },
    { name: 'CRI (Coke Reactivity Index)', tag: 'CO_CRI', value: 25.8, unit: '%', target: 25.5, min: 24, max: 27, status: 'amber' },
    { name: 'Equipment Reliability', tag: 'CO_RELIABILITY', value: 92.5, unit: '%', target: 95, min: 85, max: 100, status: 'amber' },
    { name: 'Safety (LTI)', tag: 'CO_SAFETY', value: 0, unit: 'LTI', target: 0, min: 0, max: 5, status: 'green' },
  ],
};

// ─── 4. Blast Furnace ──────────────────────────────────────────────
const blastFurnace = {
  id: 'BF',
  name: 'Blast Furnace',
  shortName: 'BF',
  icon: 'flame',
  order: 4,
  status: 'operating',
  kpis: {
    production: {
      value: 6520,
      unit: 'T/day HM',
      target: 6800,
      trend: generateTrend(6520, 150),
    },
    conversionCost: {
      value: 18950,
      unit: '₹/THM',
      target: 18200,
      trend: generateTrend(18950, 300),
    },
    fuelRate: {
      value: 498,
      unit: 'kg/THM',
      target: 485,
      trend: generateTrend(498, 8),
    },
    cokeRate: {
      value: 345,
      unit: 'kg/THM',
      target: 335,
      trend: generateTrend(345, 6),
    },
    pciRate: {
      value: 174,
      unit: 'kg/THM',
      target: 180,
      trend: generateTrend(174, 5),
    },
    gasUtilization: {
      value: 48.8,
      unit: '%',
      target: 50,
      trend: generateTrend(48.8, 0.8),
    },
    raft: {
      value: 2060,
      unit: '°C',
      target: 2100,
      trend: generateTrend(2060, 30),
    },
    slagRate: {
      value: 315,
      unit: 'kg/THM',
      target: 300,
      trend: generateTrend(315, 10),
    },
    silicon: {
      value: 0.42,
      unit: 'Si %',
      target: 0.38,
      trend: generateTrend(0.42, 0.05),
    },
    reliability: {
      value: 95.5,
      unit: '%',
      target: 96.5,
      trend: generateTrend(95.5, 0.8),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Sinter Fe%', tag: 'BF_SINTER_FE', value: 64.2, unit: '%', target: 64, min: 62, max: 66, status: 'green' },
    { name: 'Al2O3', tag: 'BF_AL2O3', value: 3.1, unit: '%', target: 3.2, min: 2.8, max: 3.5, status: 'amber' },
    { name: 'SiO2', tag: 'BF_SIO2', value: 5.8, unit: '%', target: 5.5, min: 5.2, max: 6.0, status: 'amber' },
    { name: 'Burden Moisture', tag: 'BF_MOIST', value: 7.0, unit: '%', target: 7.0, min: 6.0, max: 8.0, status: 'green' },
    { name: 'Sinter Ratio', tag: 'BF_SINTER_RATIO', value: 68, unit: '%', target: 68, min: 65, max: 72, status: 'green' },
    { name: 'Pellet Ratio', tag: 'BF_PELLET_RATIO', value: 22, unit: '%', target: 22, min: 18, max: 25, status: 'green' },
    { name: 'Lump Ore Ratio', tag: 'BF_LUMP_RATIO', value: 10, unit: '%', target: 10, min: 8, max: 12, status: 'green' },
    { name: 'CSR', tag: 'BF_CSR', value: 66.0, unit: '%', target: 67, min: 65, max: 70, status: 'amber' },
    { name: 'CRI', tag: 'BF_CRI', value: 25.5, unit: '%', target: 25, min: 24, max: 27, status: 'amber' },
    { name: 'M40', tag: 'BF_M40', value: 85.0, unit: '%', target: 85.5, min: 83, max: 88, status: 'amber' },
  ],
  processParams: [
    { name: 'RAFT', tag: 'BF_RAFT', value: 2060, unit: '°C', target: 2100, min: 1900, max: 2200, status: 'amber' },
    { name: 'Gas Utilization', tag: 'BF_GAS_UTIL', value: 48.8, unit: '%', target: 50, min: 45, max: 52, status: 'amber' },
    { name: 'Permeability', tag: 'BF_PERM', value: 8.2, unit: 'Pa', target: 8.5, min: 7.5, max: 10.0, status: 'green' },
    { name: 'Top Gas Temp', tag: 'BF_TGT', value: 165, unit: '°C', target: 155, min: 140, max: 180, status: 'amber' },
    { name: 'Blast Pressure', tag: 'BF_PRESSURE', value: 4.0, unit: 'bar', target: 4.1, min: 3.5, max: 4.5, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Stove A/G Ratio', tag: 'BF_AG_RATIO', value: 1.09, unit: 'ratio', target: 1.19, min: 1.05, max: 1.25, status: 'amber' },
    { name: 'Blast Volume', tag: 'BF_BLAST_VOL', value: 3950, unit: 'Nm\u00B3/min', target: 4100, min: 3700, max: 4300, status: 'amber' },
    { name: 'O2 Enrichment', tag: 'BF_O2_ENR', value: 4.8, unit: '%', target: 5.2, min: 4.0, max: 6.0, status: 'amber' },
    { name: 'PCI Rate', tag: 'BF_PCI', value: 174, unit: 'kg/THM', target: 180, min: 150, max: 200, status: 'amber' },
    { name: 'Burden Sequence', tag: 'BF_BURDEN_SEQ', value: 0, unit: 'COOO=0, COCO=1', target: 1, min: 0, max: 1, status: 'amber' },
    { name: 'Flux Rate', tag: 'BF_FLUX', value: 38, unit: 't/hr', target: 41, min: 35, max: 45, status: 'amber' },
    { name: 'Blast Moisture', tag: 'BF_MOISTURE', value: 14.5, unit: 'g/Nm\u00B3', target: 12.0, min: 10.0, max: 16.0, status: 'red' },
    { name: 'Tapping Interval', tag: 'BF_TAP_INTERVAL', value: 118, unit: 'min', target: 110, min: 100, max: 130, status: 'amber' },
  ],
  outputParams: [
    { name: 'Hot Metal Production', tag: 'BF_HM_PROD', value: 6520, unit: 'T/day', target: 6800, min: 6000, max: 7200, status: 'amber' },
    { name: 'Hot Metal Silicon', tag: 'BF_SI', value: 0.42, unit: '%', target: 0.38, min: 0.35, max: 0.50, status: 'red' },
    { name: 'Hot Metal Sulfur', tag: 'BF_S', value: 0.028, unit: '%', target: 0.025, min: 0.020, max: 0.035, status: 'amber' },
    { name: 'Hot Metal Temperature', tag: 'BF_TEMP', value: 1498, unit: '°C', target: 1510, min: 1450, max: 1550, status: 'amber' },
    { name: 'Slag Rate', tag: 'BF_SLAG', value: 134, unit: 'T/hr', target: 128, min: 120, max: 145, status: 'amber' },
    { name: 'BF Gas Volume', tag: 'BF_GAS', value: 624500, unit: 'Nm\u00B3/hr', target: 640000, min: 600000, max: 680000, status: 'amber' },
  ],
};

// ─── 5. Basic Oxygen Furnace ────────────────────────────────────────
const bof = {
  id: 'BOF',
  name: 'Basic Oxygen Furnace',
  shortName: 'BOF',
  icon: 'zap',
  order: 5,
  status: 'operating',
  kpis: {
    production: {
      value: 6200,
      unit: 'T/day',
      target: 6200,
      trend: generateTrend(6200, 200),
    },
    conversionCost: {
      value: 46500,
      unit: '₹/T',
      target: 45000,
      trend: generateTrend(46500, 800),
    },
    quality: {
      value: 89.5,
      unit: 'Yield %',
      target: 90,
      trend: generateTrend(89.5, 1.2),
    },
    reliability: {
      value: 96.2,
      unit: '%',
      target: 96.5,
      trend: generateTrend(96.2, 0.8),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Hot Metal', tag: 'BOF_HM', value: 85.0, unit: '%', target: 85, min: 83, max: 87, status: 'green' },
    { name: 'Scrap Steel', tag: 'BOF_SCRAP', value: 12.0, unit: '%', target: 12, min: 10, max: 14, status: 'green' },
    { name: 'Fluxes (Lime)', tag: 'BOF_FLUX', value: 3.0, unit: '%', target: 3, min: 2.8, max: 3.2, status: 'green' },
  ],
  processParams: [
    { name: 'Blow Oxygen Rate', tag: 'BOF_O2_RATE', value: 2850, unit: 'Nm\u00B3/min', target: 2900, min: 2700, max: 3000, status: 'amber' },
    { name: 'Lance Height', tag: 'BOF_LANCE_HEIGHT', value: 2.45, unit: 'm', target: 2.5, min: 2.3, max: 2.7, status: 'amber' },
    { name: 'Bath Temperature', tag: 'BOF_BATH_TEMP', value: 1685, unit: '°C', target: 1700, min: 1650, max: 1750, status: 'amber' },
    { name: 'Carbon Content', tag: 'BOF_CARBON', value: 0.18, unit: '%', target: 0.15, min: 0.10, max: 0.25, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'O2 Flow Rate', tag: 'BOF_O2_FLOW', value: 2850, unit: 'Nm\u00B3/min', target: 2900, min: 2700, max: 3000, status: 'amber' },
    { name: 'Lance Position', tag: 'BOF_LANCE_POS', value: 2.45, unit: 'm', target: 2.5, min: 2.3, max: 2.7, status: 'amber' },
    { name: 'Flux Addition', tag: 'BOF_FLUX_ADD', value: 180, unit: 'kg/T', target: 185, min: 170, max: 200, status: 'amber' },
    { name: 'Coolant Rate', tag: 'BOF_COOLANT', value: 45.2, unit: 'T/heat', target: 50, min: 40, max: 60, status: 'amber' },
  ],
  outputParams: [
    { name: 'Liquid Steel Production', tag: 'BOF_PRODUCTION', value: 6200, unit: 'T/day', target: 6200, min: 5800, max: 6600, status: 'green' },
    { name: 'Turn Down Carbon', tag: 'BOF_TURN_C', value: 0.18, unit: '%', target: 0.15, min: 0.10, max: 0.25, status: 'amber' },
    { name: 'Turn Down Temperature', tag: 'BOF_TURN_TEMP', value: 1685, unit: '°C', target: 1700, min: 1650, max: 1750, status: 'amber' },
    { name: 'Yield', tag: 'BOF_YIELD', value: 89.5, unit: '%', target: 90, min: 88, max: 92, status: 'amber' },
    { name: 'Blow Time', tag: 'BOF_BLOW_TIME', value: 18.5, unit: 'min', target: 18, min: 17, max: 20, status: 'amber' },
  ],
};

// ─── 6. Ladle Furnace ──────────────────────────────────────────────
const lf = {
  id: 'LF',
  name: 'Ladle Furnace',
  shortName: 'LF',
  icon: 'droplet',
  order: 6,
  status: 'operating',
  kpis: {
    production: {
      value: 28,
      unit: 'heats/day',
      target: 28,
      trend: generateTrend(28, 2),
    },
    conversionCost: {
      value: 3200,
      unit: '₹/T alloy',
      target: 3000,
      trend: generateTrend(3200, 200),
    },
    quality: {
      value: 99.1,
      unit: '% spec',
      target: 99.5,
      trend: generateTrend(99.1, 0.5),
    },
    reliability: {
      value: 97.5,
      unit: '%',
      target: 98,
      trend: generateTrend(97.5, 0.6),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Liquid Steel (from BOF)', tag: 'LF_STEEL_IN', value: 100, unit: '%', target: 100, min: 100, max: 100, status: 'green' },
    { name: 'Ferro-Manganese', tag: 'LF_FEMN', value: 4.2, unit: 'kg/T', target: 4.0, min: 3.5, max: 5.0, status: 'amber' },
    { name: 'Ferro-Silicon', tag: 'LF_FESI', value: 2.8, unit: 'kg/T', target: 3.0, min: 2.5, max: 3.5, status: 'amber' },
    { name: 'Aluminum Wire', tag: 'LF_AL_WIRE', value: 0.45, unit: 'kg/T', target: 0.5, min: 0.3, max: 0.6, status: 'amber' },
    { name: 'CaSi Wire', tag: 'LF_CASI', value: 0.32, unit: 'kg/T', target: 0.35, min: 0.25, max: 0.45, status: 'amber' },
  ],
  processParams: [
    { name: 'Arc Power', tag: 'LF_ARC_POWER', value: 45.2, unit: 'MW', target: 48, min: 42, max: 52, status: 'amber' },
    { name: 'Argon Flow', tag: 'LF_ARGON_FLOW', value: 0.28, unit: 'Nm\u00B3/min', target: 0.3, min: 0.25, max: 0.35, status: 'amber' },
    { name: 'Steel Temperature', tag: 'LF_STEEL_TEMP', value: 1645, unit: '°C', target: 1650, min: 1620, max: 1680, status: 'amber' },
    { name: 'Slag Thickness', tag: 'LF_SLAG_THICK', value: 85, unit: 'mm', target: 90, min: 75, max: 105, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Electrode Position', tag: 'LF_ELEC_POS', value: 420, unit: 'mm', target: 430, min: 400, max: 460, status: 'amber' },
    { name: 'Alloy Addition Rate', tag: 'LF_ALLOY_ADD', value: 12.5, unit: 'kg/min', target: 12, min: 11, max: 14, status: 'amber' },
    { name: 'Argon Rate', tag: 'LF_ARGON_RATE', value: 0.28, unit: 'Nm\u00B3/min', target: 0.3, min: 0.25, max: 0.35, status: 'amber' },
    { name: 'Heating Rate', tag: 'LF_HEAT_RATE', value: 4.2, unit: '°C/min', target: 4.5, min: 3.5, max: 5.0, status: 'amber' },
  ],
  outputParams: [
    { name: 'Treatment Time', tag: 'LF_TREATMENT_TIME', value: 32.5, unit: 'min', target: 30, min: 28, max: 35, status: 'amber' },
    { name: 'Final Temperature', tag: 'LF_FINAL_TEMP', value: 1645, unit: '°C', target: 1650, min: 1620, max: 1680, status: 'amber' },
    { name: 'Chemistry Hit Rate', tag: 'LF_CHEMISTRY_HIT', value: 99.1, unit: '%', target: 99.5, min: 98, max: 100, status: 'amber' },
    { name: 'Sulfur Removal', tag: 'LF_DESULF', value: 72.5, unit: '%', target: 75, min: 65, max: 85, status: 'amber' },
    { name: 'Total Oxygen', tag: 'LF_TOTAL_O', value: 18.2, unit: 'ppm', target: 15, min: 10, max: 25, status: 'amber' },
  ],
};

// ─── 7. Continuous Casting ──────────────────────────────────────────
const cc = {
  id: 'CC',
  name: 'Continuous Casting',
  shortName: 'CC',
  icon: 'square',
  order: 7,
  status: 'operating',
  kpis: {
    production: {
      value: 6050,
      unit: 'T/day',
      target: 6050,
      trend: generateTrend(6050, 150),
    },
    conversionCost: {
      value: 2800,
      unit: '₹/T',
      target: 2600,
      trend: generateTrend(2800, 200),
    },
    quality: {
      value: 0.3,
      unit: 'breakout/mo',
      target: 0.2,
      trend: generateTrend(0.3, 0.15),
    },
    reliability: {
      value: 92.8,
      unit: '%',
      target: 95,
      trend: generateTrend(92.8, 1.5),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Refined Liquid Steel', tag: 'CC_STEEL_IN', value: 100, unit: '%', target: 100, min: 100, max: 100, status: 'green' },
    { name: 'Mould Powder', tag: 'CC_MOULD_POWDER', value: 0.55, unit: 'kg/T', target: 0.5, min: 0.4, max: 0.7, status: 'amber' },
    { name: 'Tundish Flux', tag: 'CC_TUNDISH_FLUX', value: 1.2, unit: 'kg/T', target: 1.0, min: 0.8, max: 1.5, status: 'amber' },
  ],
  processParams: [
    { name: 'Casting Speed', tag: 'CC_SPEED', value: 1.28, unit: 'm/min', target: 1.32, min: 1.2, max: 1.4, status: 'amber' },
    { name: 'Mould Level', tag: 'CC_MOULD_LEVEL', value: 85, unit: 'mm', target: 90, min: 80, max: 100, status: 'amber' },
    { name: 'Tundish Temperature', tag: 'CC_TUNDISH_TEMP', value: 1560, unit: '°C', target: 1580, min: 1540, max: 1600, status: 'amber' },
    { name: 'SEN Depth', tag: 'CC_SEN_DEPTH', value: 380, unit: 'mm', target: 400, min: 360, max: 420, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Casting Speed Setpoint', tag: 'CC_SPEED_SP', value: 1.28, unit: 'm/min', target: 1.32, min: 1.2, max: 1.4, status: 'amber' },
    { name: 'Water Flow Rate', tag: 'CC_WATER_FLOW', value: 95.2, unit: 'm\u00B3/hr', target: 100, min: 90, max: 110, status: 'amber' },
    { name: 'Mould Oscillation', tag: 'CC_MOULD_OSC', value: 8.2, unit: 'mm', target: 8.5, min: 7.5, max: 9.5, status: 'amber' },
    { name: 'Secondary Cooling Zone', tag: 'CC_SEC_COOL', value: 0.85, unit: 'L/kg', target: 0.9, min: 0.7, max: 1.1, status: 'amber' },
  ],
  outputParams: [
    { name: 'Cast Production', tag: 'CC_PRODUCTION', value: 6050, unit: 'T/day', target: 6050, min: 5500, max: 6500, status: 'green' },
    { name: 'Breakout Rate', tag: 'CC_BREAKOUT', value: 0.3, unit: 'events/month', target: 0.2, min: 0, max: 0.5, status: 'amber' },
    { name: 'Surface Quality Score', tag: 'CC_SURFACE_QUALITY', value: 82.5, unit: 'score', target: 85, min: 80, max: 95, status: 'amber' },
    { name: 'Slab Width Accuracy', tag: 'CC_WIDTH_ACC', value: 98.2, unit: '%', target: 99, min: 97, max: 100, status: 'amber' },
    { name: 'Internal Crack Index', tag: 'CC_CRACK_IDX', value: 1.8, unit: 'idx', target: 1.5, min: 0, max: 3.0, status: 'amber' },
  ],
};

// ─── 8. Hot Rolling Mill ────────────────────────────────────────────
const hotRollingMill = {
  id: 'HRM',
  name: 'Hot Rolling Mill',
  shortName: 'HRM',
  icon: 'move-horizontal',
  order: 8,
  status: 'operating',
  kpis: {
    production: {
      value: 4200,
      unit: 'T/day',
      target: 4500,
      trend: generateTrend(4200, 120),
    },
    conversionCost: {
      value: 5400,
      unit: '₹/T',
      target: 5200,
      trend: generateTrend(5400, 150),
    },
    quality: {
      value: 98.5,
      unit: 'FPY %',
      target: 99.0,
      trend: generateTrend(98.5, 0.4),
    },
    reliability: {
      value: 93.8,
      unit: '%',
      target: 95,
      trend: generateTrend(93.8, 1.0),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'Slabs (from CC)', tag: 'HRM_SLAB_IN', value: 100, unit: '%', target: 100, min: 100, max: 100, status: 'green' },
    { name: 'Slab Thickness', tag: 'HRM_SLAB_THICK', value: 230, unit: 'mm', target: 230, min: 200, max: 260, status: 'green' },
    { name: 'Slab Width', tag: 'HRM_SLAB_WIDTH', value: 1250, unit: 'mm', target: 1250, min: 900, max: 1600, status: 'green' },
    { name: 'Slab Temperature (Charging)', tag: 'HRM_SLAB_TEMP', value: 850, unit: '°C', target: 900, min: 750, max: 1000, status: 'amber' },
  ],
  processParams: [
    { name: 'Reheat Furnace Temperature', tag: 'HRM_REHEAT_TEMP', value: 1230, unit: '°C', target: 1240, min: 1200, max: 1280, status: 'amber' },
    { name: 'Roughing Mill Exit Temp', tag: 'HRM_ROUGH_TEMP', value: 1085, unit: '°C', target: 1090, min: 1060, max: 1120, status: 'amber' },
    { name: 'Finishing Mill Entry Temp', tag: 'HRM_FIN_ENTRY_TEMP', value: 1045, unit: '°C', target: 1050, min: 1020, max: 1080, status: 'amber' },
    { name: 'Finishing Mill Exit Temp', tag: 'HRM_FIN_EXIT_TEMP', value: 885, unit: '°C', target: 890, min: 860, max: 920, status: 'amber' },
    { name: 'Coiling Temperature', tag: 'HRM_COIL_TEMP', value: 620, unit: '°C', target: 630, min: 580, max: 680, status: 'amber' },
    { name: 'Rolling Speed', tag: 'HRM_ROLL_SPEED', value: 12.5, unit: 'm/s', target: 13.0, min: 10, max: 15, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Furnace Zone Setpoints', tag: 'HRM_FURNACE_SP', value: 1230, unit: '°C', target: 1240, min: 1200, max: 1280, status: 'amber' },
    { name: 'Roll Gap (Roughing)', tag: 'HRM_ROUGH_GAP', value: 42.5, unit: 'mm', target: 42, min: 35, max: 50, status: 'amber' },
    { name: 'Roll Gap (Finishing)', tag: 'HRM_FIN_GAP', value: 2.8, unit: 'mm', target: 2.5, min: 1.5, max: 6.0, status: 'amber' },
    { name: 'Descaler Pressure', tag: 'HRM_DESCALE_PRESS', value: 180, unit: 'bar', target: 200, min: 150, max: 220, status: 'amber' },
    { name: 'Laminar Cooling Flow', tag: 'HRM_COOL_FLOW', value: 8500, unit: 'm\u00B3/hr', target: 9000, min: 7000, max: 11000, status: 'amber' },
    { name: 'Roll Force (F7)', tag: 'HRM_ROLL_FORCE', value: 22500, unit: 'kN', target: 22000, min: 18000, max: 26000, status: 'amber' },
  ],
  outputParams: [
    { name: 'HR Coil Production', tag: 'HRM_PRODUCTION', value: 4200, unit: 'T/day', target: 4500, min: 3800, max: 5000, status: 'amber' },
    { name: 'First Pass Yield', tag: 'HRM_FPY', value: 98.5, unit: '%', target: 99.0, min: 97, max: 100, status: 'amber' },
    { name: 'Thickness Accuracy (\u00B10.02mm)', tag: 'HRM_THICK_ACC', value: 96.8, unit: '%', target: 98.0, min: 95, max: 100, status: 'amber' },
    { name: 'Width Accuracy (\u00B13mm)', tag: 'HRM_WIDTH_ACC', value: 97.5, unit: '%', target: 98.5, min: 96, max: 100, status: 'amber' },
    { name: 'Flatness (I-Units)', tag: 'HRM_FLATNESS', value: 12.5, unit: 'I-units', target: 10, min: 0, max: 25, status: 'amber' },
    { name: 'Surface Defect Rate', tag: 'HRM_SURFACE_DEF', value: 1.5, unit: '%', target: 1.0, min: 0, max: 3.0, status: 'amber' },
    { name: 'Mechanical Properties Hit', tag: 'HRM_MECH_HIT', value: 97.2, unit: '%', target: 98.0, min: 95, max: 100, status: 'amber' },
    { name: 'Scale Loss', tag: 'HRM_SCALE_LOSS', value: 1.2, unit: '%', target: 1.0, min: 0.5, max: 2.0, status: 'amber' },
  ],
};

// ─── 9. Cold Rolling Mill ───────────────────────────────────────────
const coldRollingMill = {
  id: 'CRM',
  name: 'Cold Rolling Mill',
  shortName: 'CRM',
  icon: 'layers',
  order: 9,
  status: 'operating',
  kpis: {
    production: {
      value: 1850,
      unit: 'T/day',
      target: 2000,
      trend: generateTrend(1850, 80),
    },
    conversionCost: {
      value: 7200,
      unit: '₹/T',
      target: 6800,
      trend: generateTrend(7200, 200),
    },
    quality: {
      value: 97.8,
      unit: 'Yield %',
      target: 98.5,
      trend: generateTrend(97.8, 0.5),
    },
    reliability: {
      value: 91.5,
      unit: '%',
      target: 94,
      trend: generateTrend(91.5, 1.2),
    },
    safety: {
      value: 0,
      unit: 'LTI',
      target: 0,
      trend: Array(7).fill(0),
    },
  },
  rawMaterials: [
    { name: 'HR Coils (from HRM)', tag: 'CRM_HR_IN', value: 100, unit: '%', target: 100, min: 100, max: 100, status: 'green' },
    { name: 'HR Coil Thickness', tag: 'CRM_HR_THICK', value: 2.5, unit: 'mm', target: 2.5, min: 1.8, max: 4.0, status: 'green' },
    { name: 'HR Coil Width', tag: 'CRM_HR_WIDTH', value: 1220, unit: 'mm', target: 1220, min: 900, max: 1500, status: 'green' },
  ],
  processParams: [
    { name: 'Pickling Line Speed', tag: 'CRM_PICKLE_SPEED', value: 180, unit: 'm/min', target: 200, min: 150, max: 250, status: 'amber' },
    { name: 'Acid Concentration (HCl)', tag: 'CRM_ACID_CONC', value: 6.5, unit: '%', target: 7.0, min: 5.0, max: 9.0, status: 'amber' },
    { name: 'Tandem Mill Speed', tag: 'CRM_MILL_SPEED', value: 850, unit: 'm/min', target: 900, min: 600, max: 1200, status: 'amber' },
    { name: 'Rolling Oil Temperature', tag: 'CRM_OIL_TEMP', value: 48.5, unit: '°C', target: 45, min: 40, max: 55, status: 'amber' },
    { name: 'Annealing Temperature', tag: 'CRM_ANNEAL_TEMP', value: 710, unit: '°C', target: 720, min: 680, max: 750, status: 'amber' },
    { name: 'Temper Mill Elongation', tag: 'CRM_TEMPER_ELONG', value: 1.2, unit: '%', target: 1.0, min: 0.5, max: 2.0, status: 'amber' },
  ],
  manipulatedVars: [
    { name: 'Roll Gap Stand 1-5', tag: 'CRM_ROLL_GAP', value: 0.65, unit: 'mm', target: 0.60, min: 0.3, max: 1.5, status: 'amber' },
    { name: 'Rolling Force', tag: 'CRM_ROLL_FORCE', value: 14500, unit: 'kN', target: 14000, min: 10000, max: 18000, status: 'amber' },
    { name: 'Inter-Stand Tension', tag: 'CRM_TENSION', value: 125, unit: 'kN', target: 120, min: 80, max: 160, status: 'amber' },
    { name: 'Roll Coolant Flow', tag: 'CRM_COOLANT', value: 4200, unit: 'L/min', target: 4500, min: 3500, max: 5500, status: 'amber' },
    { name: 'Annealing Cycle Time', tag: 'CRM_ANNEAL_CYCLE', value: 48, unit: 'hrs', target: 45, min: 40, max: 55, status: 'amber' },
    { name: 'Temper Mill Force', tag: 'CRM_TEMPER_FORCE', value: 4500, unit: 'kN', target: 4200, min: 3000, max: 6000, status: 'amber' },
  ],
  outputParams: [
    { name: 'CR Coil Production', tag: 'CRM_PRODUCTION', value: 1850, unit: 'T/day', target: 2000, min: 1600, max: 2200, status: 'amber' },
    { name: 'Final Yield', tag: 'CRM_YIELD', value: 97.8, unit: '%', target: 98.5, min: 96, max: 100, status: 'amber' },
    { name: 'Thickness Accuracy (\u00B10.005mm)', tag: 'CRM_THICK_ACC', value: 95.5, unit: '%', target: 97.0, min: 93, max: 100, status: 'amber' },
    { name: 'Flatness (I-Units)', tag: 'CRM_FLATNESS', value: 5.2, unit: 'I-units', target: 4.0, min: 0, max: 10, status: 'amber' },
    { name: 'Surface Defect Rate', tag: 'CRM_SURFACE_DEF', value: 2.1, unit: '%', target: 1.5, min: 0, max: 4.0, status: 'amber' },
    { name: 'Roughness (Ra)', tag: 'CRM_ROUGHNESS', value: 0.85, unit: '\u00B5m', target: 0.80, min: 0.5, max: 1.5, status: 'amber' },
    { name: 'Mechanical Properties Hit', tag: 'CRM_MECH_HIT', value: 96.5, unit: '%', target: 98.0, min: 94, max: 100, status: 'amber' },
    { name: 'Annealing Quality', tag: 'CRM_ANNEAL_QUAL', value: 98.2, unit: '%', target: 99.0, min: 96, max: 100, status: 'amber' },
  ],
};

// ─── Export in value chain order ────────────────────────────────────
export const equipmentGroups = [
  sinterPlant,    // 1
  pelletPlant,    // 2
  cokeOven,       // 3
  blastFurnace,   // 4
  bof,            // 5
  lf,             // 6
  cc,             // 7
  hotRollingMill, // 8
  coldRollingMill,// 9
];

// Helper to get equipment by ID
export const getEquipment = (id) => equipmentGroups.find(e => e.id === id);

// Helper to get the primary quality KPI for any equipment
export const getQualityKpi = (equipment) => {
  if (!equipment || !equipment.kpis) return { value: 0, unit: '%', target: 0 };
  if (equipment.id === 'CO') return equipment.kpis.csr || equipment.kpis.quality || { value: 0, unit: '%', target: 0 };
  return equipment.kpis.quality || { value: 0, unit: '%', target: 0 };
};
