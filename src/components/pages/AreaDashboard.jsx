import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend
} from 'recharts';
import { TrendingUp, Brain } from 'lucide-react';
import TabNavigation from '../shared/TabNavigation';
import KpiCard from '../shared/KpiCard';
import StatusBadge from '../shared/StatusBadge';
import { formatNumber, formatCurrency, formatPercent } from '../../utils/formatters';
import { getEquipmentColor, STATUS_COLORS } from '../../utils/colors';
import { getEquipment } from '../../data/equipmentData';
import { getModelsByEquipment, getTotalAnnualValue, getModelCount } from '../../data/modelRegistry';
import { getStatus, computeMtdKpi } from '../../data/plantData';

const DAY_NUMBER = 14;

// KPI label mappings for equipment-specific names
const CO_KPI_LABELS = {
  production: 'Coke Production',
  pushRate: 'Oven Push Rate',
  ovenAvailability: 'Battery Availability',
  conversionCost: 'Total Coke Making Cost',
  energyCost: 'Coke Making Energy Cost',
  coalBlendCost: 'Coal Blend Procurement Cost',
  csr: 'CSR (Coke Strength)',
  m40: 'M40 (Large Coke %)',
  cri: 'CRI (Reactivity Index)',
  reliability: 'Equipment Reliability',
  safety: 'Safety (LTI)',
};

const BF_KPI_LABELS = {
  production: 'Hot Metal Production',
  conversionCost: 'Hot Metal Cost',
  quality: 'Silicon Content',
  fuelRate: 'Fuel Rate',
  cokeRate: 'Coke Rate',
  pciRate: 'PCI Rate',
  gasUtilization: 'Gas Utilization',
  raft: 'RAFT Temperature',
  slagRate: 'Slag Rate',
  silicon: 'Hot Metal Silicon',
  reliability: 'Equipment Reliability',
  safety: 'Safety (LTI)',
};

// KPI group definitions for each equipment
const KPI_GROUPS = {
  CO: {
    Production: ['production', 'pushRate', 'ovenAvailability'],
    Cost: ['conversionCost', 'energyCost', 'coalBlendCost'],
    Quality: ['csr', 'm40', 'cri'],
  },
  BF: {
    Production: ['production', 'fuelRate', 'cokeRate'],
    Cost: ['conversionCost', 'pciRate', 'slagRate'],
    Quality: ['quality', 'gasUtilization', 'raft'],
  },
  SP: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
  PP: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
  BOF: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
  LF: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
  CC: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
  HRM: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
  CRM: {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  },
};

const AreaDashboard = () => {
  const { areaId } = useParams();
  const equipment = getEquipment(areaId);
  const [isDay, setIsDay] = useState(true);

  if (!equipment) {
    return <div className="text-center py-12">Equipment not found</div>;
  }

  const equipmentColor = getEquipmentColor(areaId);
  const kpiLabels = areaId === 'CO' ? CO_KPI_LABELS : areaId === 'BF' ? BF_KPI_LABELS : {};

  // Get KPI groups for this equipment
  const kpiGroups = KPI_GROUPS[areaId] || {
    Production: ['production'],
    Cost: ['conversionCost'],
    Quality: ['quality'],
  };

  // Generate 24-hour production trend (example data)
  const productionTrend = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    value: equipment.kpis?.production?.value
      ? (equipment.kpis.production.value / 24) + (Math.random() - 0.5) * 50
      : 0,
  }));

  // Get equipment models for this area
  const models = getModelsByEquipment(areaId);
  const modelCount = getModelCount(areaId);
  const totalValue = getTotalAnnualValue(areaId);
  const avgAccuracy = models.length > 0
    ? Math.round((models.reduce((sum, m) => sum + (m.accuracy || 0), 0) / models.length) * 100)
    : 0;

  // Render a KPI card
  const renderKpiCard = (kpiKey) => {
    const kpi = equipment.kpis?.[kpiKey];
    if (!kpi) return null;

    const label = kpiLabels?.[kpiKey] || (kpiKey.charAt(0).toUpperCase() + kpiKey.slice(1).replace(/([A-Z])/g, ' $1'));
    let displayValue = kpi.value;
    let displayTarget = kpi.target;

    // Handle MTD vs Day toggle
    if (!isDay && kpi.unit?.includes('T')) {
      displayValue = Math.round(kpi.value * DAY_NUMBER);
      displayTarget = Math.round(kpi.target * DAY_NUMBER);
    } else if (!isDay && kpi.unit?.includes('%')) {
      // For percentages, use weighted average (no change)
      displayValue = kpi.value;
      displayTarget = kpi.target;
    } else if (!isDay && kpi.unit?.includes('₹')) {
      // For cost, use weighted average (no change from daily)
      displayValue = kpi.value;
      displayTarget = kpi.target;
    }

    const status = getStatus(displayValue, displayTarget, kpi.isLowerBetter);

    return (
      <KpiCard
        key={kpiKey}
        title={label}
        value={displayValue}
        unit={isDay ? kpi.unit : kpi.mtdUnit || kpi.unit}
        target={displayTarget}
        trend={kpi.trend || []}
        status={status}
        size="md"
        isLowerBetter={kpi.isLowerBetter || false}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with equipment info */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: equipmentColor, boxShadow: `0 0 12px ${equipmentColor}40` }}
            />
            <h1 className="text-3xl font-bold" style={{ color: '#2D2D3D' }}>
              {equipment.name}
            </h1>
            <StatusBadge
              status={equipment.status === 'operating' ? 'green' : 'amber'}
              label={equipment.status === 'operating' ? 'Operating' : 'Scheduled Maintenance'}
              showPulse={false}
            />
          </div>
          <p className="text-sm" style={{ color: '#8E8EA0' }}>
            {equipment.description || 'Equipment unit for integrated steel production'}
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="sticky top-0 z-20 bg-gray-100 -mx-6 px-6 pt-6 pb-2">
        <TabNavigation activeTab="overview" />
      </div>

      {/* Day/MTD Toggle */}
      <div className="flex items-center gap-3 bg-white p-4 rounded-lg border border-gray-200">
        <span className="text-sm font-medium" style={{ color: '#4A4A5A' }}>View:</span>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setIsDay(true)}
            className="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
            style={{
              backgroundColor: isDay ? '#7B2D8E' : 'transparent',
              color: isDay ? '#FFFFFF' : '#4A4A5A',
            }}
          >
            Today
          </button>
          <button
            onClick={() => setIsDay(false)}
            className="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
            style={{
              backgroundColor: !isDay ? '#7B2D8E' : 'transparent',
              color: !isDay ? '#FFFFFF' : '#4A4A5A',
            }}
          >
            MTD
          </button>
        </div>
      </div>

      {/* KPI Cards organized by groups */}
      {Object.entries(kpiGroups).map(([groupName, kpiKeys]) => (
        <div key={groupName}>
          <h3 className="text-sm font-semibold mb-3 uppercase tracking-wide" style={{ color: '#5C1A6E' }}>
            {groupName}
          </h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {kpiKeys.map((kpiKey) => renderKpiCard(kpiKey))}
          </div>
        </div>
      ))}

      {/* 24-hour Production Trend Chart */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={18} style={{ color: '#5C1A6E' }} />
          <h3 className="font-semibold" style={{ color: '#2D2D3D' }}>
            24-Hour Production Trend
          </h3>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={productionTrend} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8D5F5" />
            <XAxis
              dataKey="hour"
              stroke="#8E8EA0"
              style={{ fontSize: '12px' }}
              interval={2}
            />
            <YAxis stroke="#8E8EA0" style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: `1px solid ${equipmentColor}`,
                borderRadius: '6px',
                boxShadow: '0 4px 12px rgba(45,45,61,0.1)',
              }}
              cursor={{ stroke: equipmentColor, strokeWidth: 2 }}
            />
            <Legend />
            <ReferenceLine
              y={equipment.kpis?.production?.target / 24}
              stroke={equipmentColor}
              strokeDasharray="5 5"
              label={{ value: 'Target', position: 'right', fill: equipmentColor, fontSize: 12 }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={equipmentColor}
              strokeWidth={2}
              dot={false}
              name="Hourly Production (T/hr)"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* AI Models Portfolio Summary */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <Brain size={18} style={{ color: '#5C1A6E' }} />
          <h3 className="font-semibold" style={{ color: '#2D2D3D' }}>
            AI Models Portfolio
          </h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border border-gray-200 bg-blue-50">
            <div className="text-2xl font-bold" style={{ color: '#5C1A6E' }}>
              {modelCount}
            </div>
            <div className="text-sm text-gray-600">Active Models</div>
          </div>
          <div className="p-4 rounded-lg border border-gray-200 bg-purple-50">
            <div className="text-2xl font-bold" style={{ color: '#5C1A6E' }}>
              ₹{(totalValue / 10).toFixed(1)} Cr
            </div>
            <div className="text-sm text-gray-600">Annual Value</div>
          </div>
          <div className="p-4 rounded-lg border border-gray-200 bg-teal-50">
            <div className="text-2xl font-bold" style={{ color: '#5C1A6E' }}>
              {avgAccuracy}%
            </div>
            <div className="text-sm text-gray-600">Avg Accuracy</div>
          </div>
        </div>
      </div>

      {/* Equipment Description */}
      {equipment.description && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="font-semibold mb-3" style={{ color: '#2D2D3D' }}>
            About This Equipment
          </h3>
          <p style={{ color: '#4A4A5A', lineHeight: '1.6' }}>
            {equipment.description}
          </p>
        </div>
      )}
    </div>
  );
};

export default AreaDashboard;
