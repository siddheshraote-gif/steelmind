/**
 * Value Tree - Portfolio valuation breakdown by equipment and models
 * Structured for waterfall chart visualization
 */

export const valueTree = {
  // Total annual value across entire portfolio
  totalValue: 316.0,
  totalUnit: '₹ Cr/yr',

  // Equipment-level breakdown
  equipment: {
    BF: {
      name: 'Blast Furnace',
      value: 136.1,
      models: 14,
      breakdown: [
        { modelId: 'UC-BF-003', name: 'PCI Optimizer', value: 22.0, kpiImpact: 'Reduce coke rate by 6 kg/THM' },
        { modelId: 'UC-BF-007', name: 'Cruise Control', value: 35.0, kpiImpact: 'Improve margin ₹1,200/T' },
        { modelId: 'UC-BF-002', name: 'HBT Optimizer', value: 12.4, kpiImpact: 'Save 0.08 Gcal/T energy' },
        { modelId: 'UC-BF-004', name: 'Burden Optimizer', value: 15.0, kpiImpact: 'Increase HM by 80 T/day' },
        { modelId: 'UC-BF-001', name: 'Silicon Prediction', value: 9.2, kpiImpact: 'Reduce Si% by 0.05%' },
        { modelId: 'UC-BF-011', name: 'Gas Utilization', value: 6.8, kpiImpact: 'Increase utilization to 50%' },
        { modelId: 'UC-BF-013', name: 'Burden Distribution', value: 8.2, kpiImpact: 'Improve HM by 80 T/day' },
        { modelId: 'UC-BF-005', name: 'Thermal State DT', value: 7.5, kpiImpact: 'Predict RAFT, extend campaign' },
        { modelId: 'UC-BF-010', name: 'Stave Heat Loss', value: 4.1, kpiImpact: 'Extend stave life 10%' },
        { modelId: 'UC-BF-012', name: 'HM Temp Prediction', value: 4.5, kpiImpact: 'Stabilize HM temp' },
        { modelId: 'UC-BF-009', name: 'Taphole Drilling', value: 3.8, kpiImpact: 'Reduce HM loss 2%' },
        { modelId: 'UC-BF-008', name: 'Hearth Thermal PINN', value: 5.2, kpiImpact: 'Plan repairs 180 days ahead' },
        { modelId: 'UC-BF-006', name: 'Digital Twin 1D', value: 0, kpiImpact: 'Campaign life prediction' },
        { modelId: 'UC-BF-014', name: 'Campaign Life', value: 2.8, kpiImpact: 'Optimize relining schedule' },
      ],
    },
    CO: {
      name: 'Coke Oven',
      value: 43.3,
      models: 7,
      breakdown: [
        { modelId: 'UC-CO-004', name: 'Blend Optimizer', value: 18.5, kpiImpact: 'Save ₹400/T coke' },
        { modelId: 'UC-CO-005', name: 'Heat Rate Optimizer', value: 5.2, kpiImpact: 'Save 8% energy' },
        { modelId: 'UC-CO-006', name: 'Coke Oven DT', value: 7.4, kpiImpact: 'Quality prediction' },
        { modelId: 'UC-CO-001', name: 'CSR Prediction', value: 4.2, kpiImpact: 'Improve CSR to 68%' },
        { modelId: 'UC-CO-002', name: 'CRI Prediction', value: 3.1, kpiImpact: 'Target CRI 25.0%' },
        { modelId: 'UC-CO-003', name: 'M40 Prediction', value: 2.8, kpiImpact: 'Improve M40 to 86%' },
        { modelId: 'UC-CO-007', name: 'AMS Prediction', value: 2.1, kpiImpact: 'Premium pricing +2-3%' },
      ],
    },
    SP: {
      name: 'Sinter Plant',
      value: 30.4,
      models: 0,
      breakdown: [],
    },
    PP: {
      name: 'Pellet Plant',
      value: 12.6,
      models: 0,
      breakdown: [],
    },
    BOF: {
      name: 'Basic Oxygen Furnace',
      value: 47.0,
      models: 0,
      breakdown: [],
    },
    LF: {
      name: 'Ladle Furnace',
      value: 15.5,
      models: 0,
      breakdown: [],
    },
    CC: {
      name: 'Continuous Casting',
      value: 37.3,
      models: 0,
      breakdown: [],
    },
    UTL: {
      name: 'Utilities',
      value: 28.7,
      models: 0,
      breakdown: [],
    },
  },

  // KPI Waterfall for Blast Furnace (detailed example)
  kpiWaterfall: {
    title: 'Blast Furnace Coke Rate Optimization Waterfall',
    metric: 'Coke Rate (kg/THM)',
    baseline: 405,
    target: 388,
    improvements: [
      {
        label: 'Baseline',
        value: 405,
        cumulative: 405,
        source: 'Current state',
      },
      {
        label: 'HBT Optimization',
        value: -6,
        cumulative: 399,
        source: 'UC-BF-002: Improve A/G ratio',
        models: ['UC-BF-002'],
      },
      {
        label: 'PCI Optimization',
        value: -5,
        cumulative: 394,
        source: 'UC-BF-003: Increase PCI rate',
        models: ['UC-BF-003'],
      },
      {
        label: 'Burden Optimization',
        value: -4,
        cumulative: 390,
        source: 'UC-BF-004: COCO pattern',
        models: ['UC-BF-004'],
      },
      {
        label: 'Gas Utilization',
        value: -2,
        cumulative: 388,
        source: 'UC-BF-011: Improve permeability',
        models: ['UC-BF-011'],
      },
      {
        label: 'Target',
        value: 388,
        cumulative: 388,
        source: 'Target state',
      },
    ],
  },

  // Value drivers by category
  byCategory: {
    costReduction: {
      name: 'Cost Reduction',
      value: 189.3,
      percentage: 59.8,
      drivers: ['Fuel cost', 'Coal blend optimization', 'Energy efficiency', 'Conversion cost'],
    },
    productionIncrease: {
      name: 'Production Increase',
      value: 87.2,
      percentage: 27.6,
      drivers: ['HM production', 'Yield improvement', 'Throughput increase'],
    },
    qualityImprovement: {
      name: 'Quality & Reliability',
      value: 39.5,
      percentage: 12.5,
      drivers: ['Product grade premium', 'Reduced defects', 'Equipment life extension'],
    },
  },

  // Synergy matrix (interactions between models)
  synergies: [
    {
      model1: 'UC-BF-002',
      model2: 'UC-BF-003',
      description: 'HBT and PCI optimization are complementary for fuel cost reduction',
      synergisticValue: 2.5,
    },
    {
      model1: 'UC-BF-004',
      model2: 'UC-BF-011',
      description: 'Burden and gas utilization work together to improve furnace efficiency',
      synergisticValue: 3.2,
    },
    {
      model1: 'UC-CO-001',
      model2: 'UC-CO-004',
      description: 'CSR prediction feeds blend optimizer for consistent quality',
      synergisticValue: 1.8,
    },
  ],
};

// Helper to get total value for specific equipment
export const getEquipmentValue = (equipmentId) => {
  return valueTree.equipment[equipmentId]?.value || 0;
};

// Helper to get all models for specific equipment with their values
export const getEquipmentModels = (equipmentId) => {
  return valueTree.equipment[equipmentId]?.breakdown || [];
};

// Helper to calculate cumulative value across equipment
export const getCumulativeValue = (equipmentIds) => {
  return equipmentIds.reduce((sum, id) => sum + getEquipmentValue(id), 0);
};
