/**
 * Domain-expert commentary generation for ALL equipment units
 * Includes root cause analysis, advisories, and physics-based recommendations
 * Standardized structure: each unit has rootCauses, advisories, descriptions
 */

// ─── BLAST FURNACE ────────────────────────────────────────────────
const bfRootCauses = [
  {
    name: 'High Silicon (> 0.40%)',
    trigger: (eq) => {
      const si = eq.outputParams?.find(p => p.tag === 'BF_SI');
      return si && si.value > 0.40;
    },
    rootCause: 'Elevated hot metal silicon indicates excess heat in the hearth zone. Common causes: high RAFT, burden distribution issues allowing peripheral gas flow, or high slag basicity.',
    recommendation: 'Reduce blast temperature by 20-30°C, increase central coke loading, review burden distribution program. Target Si < 0.38%.',
    impact: 'Each 0.01% Si increase adds ~₹15/THM in desiliconization cost at BOF.',
    priority: 'high',
  },
  {
    name: 'Low Gas Utilization (< 49%)',
    trigger: (eq) => {
      const gu = eq.processParams?.find(p => p.tag === 'BF_GAS_UTIL');
      return gu && gu.value < 49;
    },
    rootCause: 'Poor gas utilization reflects inefficient reduction. Likely causes: channeling in the burden column, high coke rate, or peripheral gas losses.',
    recommendation: 'Optimize burden distribution to improve gas-solid contact. Check for hanging/slipping patterns. Consider increasing pellet ratio for better permeability.',
    impact: 'Each 1% improvement in ηCO saves ~5 kg coke/THM (₹2.5Cr/year).',
    priority: 'high',
  },
  {
    name: 'High Fuel Rate (> 490 kg/THM)',
    trigger: (eq) => {
      const fr = eq.kpis?.fuelRate;
      return fr && fr.value > 490;
    },
    rootCause: 'Elevated fuel rate driven by suboptimal burden quality, high slag volume, or insufficient PCI replacement ratio.',
    recommendation: 'Increase PCI rate toward 180 kg/THM target. Improve sinter quality (TI > 69%). Review coke quality (CSR target > 67).',
    impact: 'Each 10 kg/THM fuel rate reduction saves ₹4.8Cr/year at current coke prices.',
    priority: 'medium',
  },
  {
    name: 'Blast Moisture Deviation',
    trigger: (eq) => {
      const bm = eq.manipulatedVars?.find(p => p.tag === 'BF_MOISTURE');
      return bm && bm.status === 'red';
    },
    rootCause: 'Blast moisture above target (14.5 vs 12.0 g/Nm³) is reducing RAFT and increasing coke consumption.',
    recommendation: 'Check steam injection valve. Reduce moisture to 12 g/Nm³. Each g/Nm³ excess moisture reduces RAFT by ~8°C.',
    impact: 'Correcting moisture saves ~3 kg coke/THM.',
    priority: 'high',
  },
  {
    name: 'Production Below Target',
    trigger: (eq) => {
      const prod = eq.kpis?.production;
      return prod && prod.value < prod.target * 0.95;
    },
    rootCause: 'Production shortfall of ~280 T/day. Contributing factors: low blast volume (3950 vs 4100 target), intermittent tapping delays.',
    recommendation: 'Increase blast volume progressively. Check tuyere condition. Optimize tapping schedule to reduce idle time between casts.',
    impact: 'Each 100 T/day shortfall = ₹55L/day lost margin.',
    priority: 'medium',
  },
];

// ─── COKE OVEN ────────────────────────────────────────────────────
const coRootCauses = [
  {
    name: 'M40 Below Target',
    trigger: (eq) => {
      const m40 = eq.kpis?.m40;
      return m40 && m40.value < m40.target;
    },
    rootCause: 'M40 at 84.8% vs 85.5% target indicates insufficient coking. Root causes: high volatile matter in coal blend, short coking time, or wall temperature variation.',
    recommendation: 'Increase HCC proportion in blend by 2%. Extend coking time by 30 min for affected ovens. Check sub-group temperature uniformity.',
    impact: 'Each 1% M40 improvement improves BF permeability and reduces coke rate by ~2 kg/THM.',
    priority: 'medium',
  },
  {
    name: 'Battery Availability Low',
    trigger: (eq) => {
      const avail = eq.kpis?.ovenAvailability;
      return avail && avail.value < 93;
    },
    rootCause: 'Battery availability at 91.5% vs 94% target. Contributing: 3 ovens under repair, 2 ovens with door leakage, delayed pushing schedule.',
    recommendation: 'Prioritize door seal replacement. Reschedule preventive maintenance to align with low-demand periods. Target 94% availability.',
    impact: 'Each 1% availability improvement = +40 T/day coke production.',
    priority: 'high',
  },
  {
    name: 'High Conversion Cost',
    trigger: (eq) => {
      const cost = eq.kpis?.conversionCost;
      return cost && cost.value > cost.target;
    },
    rootCause: 'Conversion cost ₹20,000/T vs ₹19,500 target driven by coal blend cost (₹12,500 vs ₹12,000) and energy cost (₹4,200 vs ₹4,000).',
    recommendation: 'Optimize coal blend using AI blend optimizer. Increase SSCC proportion if CSR permits. Review gas recovery efficiency.',
    impact: 'Each ₹500/T cost reduction on 4100 T/day = ₹7.5Cr/year savings.',
    priority: 'medium',
  },
];

// ─── SINTER PLANT ─────────────────────────────────────────────────
const spRootCauses = [
  {
    name: 'Suction Below Target',
    trigger: (eq) => {
      const s = eq.processParams?.find(p => p.tag === 'SP_SUCTION');
      return s && s.value < s.target;
    },
    rootCause: 'Suction at 1850 Pa vs 1900 target indicates permeability issues. Likely excess moisture in mix or inconsistent bed depth.',
    recommendation: 'Adjust water addition to maintain 6.5% mix moisture. Ensure uniform bed depth across strand width.',
    impact: 'Restoring permeability improves throughput by 3-5%.',
    priority: 'medium',
  },
  {
    name: 'Tumble Index Concern',
    trigger: (eq) => {
      const ti = eq.outputParams?.find(p => p.tag === 'SP_TI');
      return ti && ti.value < ti.target;
    },
    rootCause: 'TI at 68.5% vs 69% target. Low tumble index increases fines generation in BF, reducing permeability.',
    recommendation: 'Increase ignition temperature by 5°C. Optimize coke breeze rate. Check return fines quality.',
    impact: 'Each 1% TI improvement reduces BF return fines by ~0.5%.',
    priority: 'medium',
  },
];

// ─── PELLET PLANT ─────────────────────────────────────────────────
const ppRootCauses = [
  {
    name: 'Induration Temperature Low',
    trigger: (eq) => {
      const t = eq.processParams?.find(p => p.tag === 'PP_INDURATION_TEMP');
      return t && t.value < t.target;
    },
    rootCause: 'Induration at 1250°C vs 1260°C target. Under-firing reduces compression strength and increases swelling index.',
    recommendation: 'Increase firing zone temperature. Check fuel flow distribution. Verify thermocouple calibration.',
    impact: 'Each 10°C increase improves CCS by ~5 N.',
    priority: 'medium',
  },
  {
    name: 'Reliability Below Target',
    trigger: (eq) => {
      const r = eq.kpis?.reliability;
      return r && r.value < r.target;
    },
    rootCause: 'Reliability at 93.2% vs 95% target. Grate bar failures and kiln alignment issues causing unplanned downtime.',
    recommendation: 'Schedule grate bar replacement during next planned shutdown. Check kiln drive alignment.',
    impact: 'Each 1% reliability improvement = +23 T/day pellet production.',
    priority: 'medium',
  },
];

// ─── BOF ──────────────────────────────────────────────────────────
const bofRootCauses = [
  {
    name: 'Tap-to-Tap Time High',
    trigger: (eq) => {
      const p = eq.processParams?.find(p => p.tag === 'BOF_TTT');
      return p && p.value > 42;
    },
    rootCause: 'TTT averaging 43 min vs 42 target. Delayed slag splashing and reblowing adding cycle time.',
    recommendation: 'Optimize lance height profile. Implement sublance for early endpoint detection. Reduce reblow frequency.',
    impact: 'Each 1 min TTT reduction adds ~1 extra heat/day = +165 T/day.',
    priority: 'medium',
  },
  {
    name: 'Endpoint Carbon Control',
    trigger: (eq) => {
      const c = eq.outputParams?.find(p => p.tag === 'BOF_TAP_C');
      return c && Math.abs(c.value - c.target) > 0.005;
    },
    rootCause: 'Carbon endpoint accuracy ±0.008% vs ±0.005% target. Inconsistent hot metal Si causing variable blow patterns.',
    recommendation: 'Deploy AI carbon prediction model. Standardize reblow decision criteria. Improve sublance sampling frequency.',
    impact: 'Better endpoint control reduces LF processing time by 3-5 min/heat.',
    priority: 'high',
  },
];

// ─── LADLE FURNACE ────────────────────────────────────────────────
const lfRootCauses = [
  {
    name: 'Treatment Time Extended',
    trigger: (eq) => {
      const t = eq.processParams?.find(p => p.tag === 'LF_TREATMENT_TIME');
      return t && t.value > 35;
    },
    rootCause: 'Average treatment time 36 min vs 35 target. Extended desulphurization and temperature adjustment cycles.',
    recommendation: 'Optimize alloy addition sequence. Pre-heat ladle to reduce temperature loss. Target first-hit chemistry.',
    impact: 'Each 1 min treatment reduction improves caster sequence continuity.',
    priority: 'low',
  },
];

// ─── CONTINUOUS CASTING ───────────────────────────────────────────
const ccRootCauses = [
  {
    name: 'Mold Level Fluctuation',
    trigger: (eq) => {
      const ml = eq.processParams?.find(p => p.tag === 'CC_MOLD_LEVEL');
      return ml && Math.abs(ml.value) > 3;
    },
    rootCause: 'Mold level fluctuation ±4mm vs ±3mm target. SEN clogging and ladle flow variability contributing.',
    recommendation: 'Implement ML-PID hybrid mold level control. Monitor SEN condition with clogging detection model.',
    impact: 'Stable mold level reduces surface crack occurrence by 30-40%.',
    priority: 'high',
  },
  {
    name: 'Surface Defect Rate High',
    trigger: (eq) => {
      const d = eq.outputParams?.find(p => p.tag === 'CC_DEFECT_RATE');
      return d && d.value > 1.0;
    },
    rootCause: 'Surface defect rate 1.2% vs 1.0% target. Oscillation mark depth and mold flux inconsistency.',
    recommendation: 'Optimize oscillation parameters. Review mold flux properties. Deploy CNN surface inspection for early detection.',
    impact: 'Each 0.1% defect reduction saves ₹1.2Cr/year in downstream scarfing.',
    priority: 'medium',
  },
];

// ─── HOT ROLLING MILL ────────────────────────────────────────────
const hrmRootCauses = [
  {
    name: 'FRT Deviation',
    trigger: (eq) => {
      const frt = eq.processParams?.find(p => p.tag === 'HRM_FRT');
      return frt && Math.abs(frt.value - frt.target) > 10;
    },
    rootCause: 'Finishing temperature at 870°C vs target range. Inconsistent reheat discharge temperature and variable descaling.',
    recommendation: 'Optimize reheat furnace zone setpoints. Calibrate interstand cooling. Deploy ML-based FRT prediction.',
    impact: 'Consistent FRT within ±5°C improves mechanical property hit rate by 8-10%.',
    priority: 'high',
  },
  {
    name: 'Fuel Consumption High',
    trigger: (eq) => {
      const fc = eq.processParams?.find(p => p.tag === 'HRM_FUEL_CONS');
      return fc && fc.value > 1.15;
    },
    rootCause: 'Reheat furnace fuel consumption 1.18 GJ/T vs 1.10 target. Gap heating and suboptimal zone temperature profile.',
    recommendation: 'Implement pulse firing AI. Optimize slab sequencing to reduce gaps. Target 3-5% fuel reduction.',
    impact: 'Each 0.05 GJ/T reduction saves ₹3.2Cr/year.',
    priority: 'medium',
  },
];

// ─── COLD ROLLING MILL ───────────────────────────────────────────
const crmRootCauses = [
  {
    name: 'Thickness Tolerance Deviation',
    trigger: (eq) => {
      const t = eq.processParams?.find(p => p.tag === 'CRM_EXIT_THICKNESS');
      return t && Math.abs(t.value - 0.8) > 0.005;
    },
    rootCause: 'Exit thickness tolerance ±0.4% vs ±0.25% target. Friction variation and roll eccentricity affecting AGC.',
    recommendation: 'Deploy ML friction compensation model. Run eccentricity compensation (FFT + LSTM). Check roll grinder quality.',
    impact: 'Improved gauge accuracy reduces customer claims by 20-30%.',
    priority: 'high',
  },
  {
    name: 'Surface Quality Concern',
    trigger: (eq) => {
      const sd = eq.outputParams?.find(p => p.tag === 'CRM_SURFACE_DEFECT');
      return sd && sd.value > 0.4;
    },
    rootCause: 'Surface defect rate 0.5% vs 0.3% target. Emulsion contamination and roll mark transfer.',
    recommendation: 'Monitor emulsion iron content and pH. Adjust roll change schedule. Deploy ResNet surface inspection.',
    impact: 'Each 0.1% surface defect reduction improves prime yield by ~0.15%.',
    priority: 'medium',
  },
];

// ─── Root cause lookup by equipment ───────────────────────────────
const ROOT_CAUSES = {
  BF: bfRootCauses,
  CO: coRootCauses,
  SP: spRootCauses,
  PP: ppRootCauses,
  BOF: bofRootCauses,
  LF: lfRootCauses,
  CC: ccRootCauses,
  HRM: hrmRootCauses,
  CRM: crmRootCauses,
};

// Equipment descriptions for commentary context
const EQUIPMENT_DESCRIPTIONS = {
  SP: 'Sinter Plant agglomerates iron ore fines into sinter for blast furnace charging. Key performance drivers: permeability, tumble index, and FeO content.',
  PP: 'Pellet Plant produces high-quality iron ore pellets for blast furnace burden. Critical metrics: compression strength (CCS), porosity, and swelling index.',
  CO: 'Coke Oven Battery converts coal blend into metallurgical coke. CSR, M40, and CRI are the three pillars of coke quality that directly impact blast furnace efficiency.',
  BF: 'Blast Furnace is the core ironmaking unit producing hot metal from iron burden and coke. Throughput (T/day), quality (Si%, temperature), and efficiency (fuel rate, gas utilization) are the three performance dimensions.',
  BOF: 'Basic Oxygen Furnace refines hot metal into crude steel through oxygen blowing. Endpoint carbon and temperature control, tap-to-tap time, and yield are key metrics.',
  LF: 'Ladle Furnace performs secondary refining — adjusting chemistry, temperature, and inclusion cleanliness before casting. Treatment time and first-hit accuracy drive performance.',
  CC: 'Continuous Casting solidifies liquid steel into slabs. Casting speed, mold level stability, and surface quality are critical. Breakout prevention is the top safety priority.',
  HRM: 'Hot Rolling Mill reduces cast slabs to strip. Finishing temperature, coiling temperature, and thickness accuracy determine mechanical properties and product quality.',
  CRM: 'Cold Rolling Mill further reduces hot rolled strip for automotive and appliance grades. Gauge accuracy, surface quality, and mechanical properties (r-value, n-value) are critical.',
};

// Generate commentary for any equipment
export const generateCommentary = (equipment) => {
  if (!equipment) return null;
  const areaId = equipment.id;
  const rootCauses = ROOT_CAUSES[areaId] || [];

  // Evaluate which root causes are active
  const activeIssues = rootCauses.filter(rc => {
    try { return rc.trigger(equipment); } catch { return false; }
  });

  // Calculate health score (100 - penalty for each active issue)
  const healthPenalty = activeIssues.reduce((sum, issue) => {
    return sum + (issue.priority === 'high' ? 15 : issue.priority === 'medium' ? 8 : 3);
  }, 0);
  const healthScore = Math.max(40, 100 - healthPenalty);

  return {
    areaId,
    equipmentName: equipment.name,
    description: EQUIPMENT_DESCRIPTIONS[areaId] || '',
    healthScore,
    healthStatus: healthScore >= 85 ? 'green' : healthScore >= 65 ? 'amber' : 'red',
    activeIssues: activeIssues.map(issue => ({
      name: issue.name,
      rootCause: issue.rootCause,
      recommendation: issue.recommendation,
      impact: issue.impact,
      priority: issue.priority,
    })),
    totalIssues: activeIssues.length,
    highPriorityCount: activeIssues.filter(i => i.priority === 'high').length,
    summary: activeIssues.length === 0
      ? `${equipment.name} is operating within normal parameters. All key metrics are tracking to target.`
      : `${equipment.name} has ${activeIssues.length} active advisory${activeIssues.length > 1 ? 's' : ''} (${activeIssues.filter(i => i.priority === 'high').length} high priority). ${activeIssues[0].name} requires immediate attention.`,
  };
};

export { ROOT_CAUSES, EQUIPMENT_DESCRIPTIONS };
