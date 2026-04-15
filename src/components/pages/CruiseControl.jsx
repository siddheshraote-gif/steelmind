import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Gauge,
  Target,
  ArrowRight,
  CheckCircle,
  Send,
  AlertTriangle,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { getEquipment } from '../../data/equipmentData.js';
import StatusBadge from '../shared/StatusBadge.jsx';
import TabNavigation from '../shared/TabNavigation.jsx';
import {
  formatNumber,
  formatCurrency,
  formatPercent,
  getKpiStatus,
} from '../../utils/formatters.js';
import {
  PURPLE,
  STATUS_COLORS,
  EQUIPMENT_COLORS,
  STATUS_BG,
  getEquipmentColor,
} from '../../utils/colors.js';

// CSS for pulsing animation
const pulseStyle = `
  @keyframes pulse-send {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  .pulse-animation {
    animation: pulse-send 1s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
`;

/**
 * ProcessGauge: Semi-circular SVG gauge for displaying process parameters
 * Shows current value, target marker, and color-coded status
 */
const ProcessGauge = ({ name, current, target, min, max, unit, isMV = false }) => {
  const range = max - min;
  const currentPercent = Math.max(0, Math.min(100, ((current - min) / range) * 100));
  const targetPercent = Math.max(0, Math.min(100, ((target - min) / range) * 100));

  // Determine status: green if within 2%, amber within 5%, red beyond 5%
  const percentDiff = Math.abs((current - target) / target) * 100;
  let statusColor = STATUS_COLORS.green;
  if (percentDiff > 5) statusColor = STATUS_COLORS.red;
  else if (percentDiff > 2) statusColor = STATUS_COLORS.amber;

  const mvColor = isMV ? PURPLE.vivid : PURPLE.deep;

  // Semi-circular gauge arc calculation (180-degree arc from 20 to 180)
  // Using SVG arc path: M (start) A (rx ry x-axis-rotation large-arc-flag sweep-flag) (end)
  const startX = 20;
  const startY = 100;
  const radius = 80;
  const endX = 20 + (currentPercent / 100) * 160;
  const endY = 100 - Math.sin(Math.PI * (currentPercent / 100)) * radius;

  // Determine if we need the large arc flag (for angles > 90 degrees)
  const largeArcFlag = currentPercent > 50 ? 1 : 0;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-full h-24">
        {/* SVG Gauge Arc */}
        <svg viewBox="0 0 200 120" className="w-full h-full" style={{ overflow: 'visible' }}>
          {/* Background arc (min to max) - light purple */}
          <path
            d="M 20 100 A 80 80 0 1 1 180 100"
            stroke={PURPLE.soft}
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />

          {/* Status arc - filled up to current value */}
          <path
            d={`M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`}
            stroke={statusColor}
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />

          {/* Target marker circle */}
          <circle
            cx={20 + (targetPercent / 100) * 160}
            cy={100 - Math.sin(Math.PI * (targetPercent / 100)) * radius}
            r="6"
            fill="white"
            stroke={mvColor}
            strokeWidth="2"
          />

          {/* Current value needle from center */}
          <line
            x1="100"
            y1="100"
            x2={100 + Math.sin(Math.PI * (currentPercent / 100)) * 70}
            y2={100 - Math.cos(Math.PI * (currentPercent / 100)) * 70}
            stroke={mvColor}
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Center pivot circle */}
          <circle cx="100" cy="100" r="5" fill={mvColor} />
        </svg>
      </div>

      {/* Value Display */}
      <div className="text-center">
        <div className="text-xl font-bold" style={{ color: mvColor }}>
          {formatNumber(current, 1)}
        </div>
        <div className="text-xs text-gray-600">{unit}</div>
      </div>

      {/* Label and MV Badge */}
      <div className="text-center w-full">
        <p className="text-xs font-medium text-gray-900 truncate">{name}</p>
        {isMV && (
          <span
            className="inline-block text-xs font-bold px-2 py-0.5 rounded mt-1 text-white"
            style={{ backgroundColor: PURPLE.vivid }}
          >
            MV
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Generate AI analysis and root cause based on equipment type and deviations
 */
const generateAiAnalysis = (areaId, manipulatedVars, processParams) => {
  const deviations = [];
  const recommendations = [];

  // Collect all parameters with significant deviations
  const allParams = [...manipulatedVars, ...processParams];
  allParams.forEach((param) => {
    const gap = param.target - param.value;
    const percentDiff = Math.abs(gap / param.target) * 100;
    if (percentDiff > 5) {
      deviations.push({
        param: param.name,
        current: param.value,
        target: param.target,
        unit: param.unit,
        gap: gap,
      });
      recommendations.push({
        action: `Adjust ${param.name} to ${formatNumber(param.target, 1)} ${param.unit}`,
        impact: `Reduce variance by ${percentDiff.toFixed(1)}%`,
      });
    }
  });

  // Determine root cause and expected savings based on equipment type
  let rootCause = '';
  let expectedSavings = 0;

  if (areaId === 'BF') {
    if (deviations.some(d => d.param.includes('O2') || d.param.includes('Enrichment'))) {
      rootCause = 'Low O2 enrichment reducing gas utilization and increasing coke rate';
      expectedSavings = 1200;
    } else if (deviations.some(d => d.param.includes('PCI'))) {
      rootCause = 'PCI rate below optimal level; fuel rate elevated';
      expectedSavings = 2100;
    } else if (deviations.some(d => d.param.includes('Blast'))) {
      rootCause = 'Blast parameters not optimized for current thermal state';
      expectedSavings = 1500;
    } else if (deviations.length > 0) {
      rootCause = 'Burden sequence and thermal state require adjustment for optimal operation';
      expectedSavings = 1100;
    }
  } else if (areaId === 'CO') {
    if (deviations.some(d => d.param.includes('Blend') || d.param.includes('HCC'))) {
      rootCause = 'Coal blend ratio not optimized; HCC content below target affecting coke quality';
      expectedSavings = 400;
    } else if (deviations.some(d => d.param.includes('Heating') || d.param.includes('Temperature'))) {
      rootCause = 'Heating cycle parameters not aligned with coal properties';
      expectedSavings = 350;
    } else if (deviations.length > 0) {
      rootCause = 'Coke oven operations require parameter optimization for quality improvement';
      expectedSavings = 300;
    }
  } else if (areaId === 'BOF') {
    if (deviations.some(d => d.param.includes('Oxygen') || d.param.includes('Lance'))) {
      rootCause = 'Oxygen blow pattern suboptimal; adjust lance height and flow rate';
      expectedSavings = 850;
    } else if (deviations.some(d => d.param.includes('Temperature') || d.param.includes('Thermal'))) {
      rootCause = 'Thermal dynamics not balanced; metal temperature control needed';
      expectedSavings = 620;
    } else if (deviations.length > 0) {
      rootCause = 'Basic oxygen furnace parameters need alignment for steel quality';
      expectedSavings = 500;
    }
  } else if (areaId === 'CC') {
    if (deviations.some(d => d.param.includes('Speed') || d.param.includes('Withdrawal'))) {
      rootCause = 'Casting speed below optimal; increase withdrawal rate and mold oscillation';
      expectedSavings = 750;
    } else if (deviations.some(d => d.param.includes('Temperature') || d.param.includes('Superheat'))) {
      rootCause = 'Steel superheat not controlled; adjust ladle temperature';
      expectedSavings = 600;
    } else if (deviations.length > 0) {
      rootCause = 'Continuous casting parameters require optimization for improved throughput';
      expectedSavings = 450;
    }
  } else if (areaId === 'LF') {
    if (deviations.some(d => d.param.includes('Temperature'))) {
      rootCause = 'Ladle temperature control suboptimal; adjust heating intensity';
      expectedSavings = 400;
    } else if (deviations.some(d => d.param.includes('Chemistry') || d.param.includes('Composition'))) {
      rootCause = 'Steel chemistry adjustment required for target composition';
      expectedSavings = 350;
    } else if (deviations.length > 0) {
      rootCause = 'Ladle furnace operation needs refinement for metallurgical targets';
      expectedSavings = 280;
    }
  } else if (areaId === 'HRM') {
    if (deviations.some(d => d.param.includes('Temperature'))) {
      rootCause = 'Slab temperature at entry not controlled; heating adjustment needed';
      expectedSavings = 1000;
    } else if (deviations.some(d => d.param.includes('Speed') || d.param.includes('Stand'))) {
      rootCause = 'Roll speed and stand pressure not optimized; reduce finish temperature';
      expectedSavings = 800;
    } else if (deviations.length > 0) {
      rootCause = 'Hot rolling mill parameters need tuning for dimensional accuracy';
      expectedSavings = 600;
    }
  } else if (areaId === 'SP') {
    if (deviations.some(d => d.param.includes('Suction'))) {
      rootCause = 'Sinter strand suction pressure not optimized; adjust ignition system';
      expectedSavings = 500;
    } else if (deviations.some(d => d.param.includes('Coke') || d.param.includes('Breeze'))) {
      rootCause = 'Coke breeze consumption above target; optimize fuel addition';
      expectedSavings = 450;
    } else if (deviations.length > 0) {
      rootCause = 'Sinter plant operational parameters require alignment for quality targets';
      expectedSavings = 350;
    }
  } else if (areaId === 'PP') {
    if (deviations.some(d => d.param.includes('Moisture') || d.param.includes('Binder'))) {
      rootCause = 'Pellet binder and moisture not balanced; adjust indurating conditions';
      expectedSavings = 400;
    } else if (deviations.length > 0) {
      rootCause = 'Pellet plant parameters require optimization for product quality';
      expectedSavings = 300;
    }
  } else if (areaId === 'CRM') {
    if (deviations.some(d => d.param.includes('Temperature'))) {
      rootCause = 'Cold rolling temperature control off-target; adjust cooling system';
      expectedSavings = 550;
    } else if (deviations.some(d => d.param.includes('Speed') || d.param.includes('Reduction'))) {
      rootCause = 'Roll speed and reduction ratio not optimized; fine-tune stand pressure';
      expectedSavings = 450;
    } else if (deviations.length > 0) {
      rootCause = 'Cold rolling mill parameters need tuning for surface finish';
      expectedSavings = 350;
    }
  } else {
    // Generic fallback for unknown equipment
    if (deviations.length > 0) {
      const highestDeviation = deviations.reduce((max, d) =>
        Math.abs(d.gap) > Math.abs(max.gap) ? d : max
      );
      rootCause = `${highestDeviation.param} is the primary deviation. Adjust process parameters to reach target performance levels and reduce operational variance.`;
      expectedSavings = 250;
    }
  }

  return {
    deviations,
    recommendations,
    rootCause,
    expectedSavings,
  };
};

const CruiseControl = () => {
  const { areaId } = useParams();
  const equipment = useMemo(() => getEquipment(areaId), [areaId]);
  const [acceptedMvs, setAcceptedMvs] = useState(new Set());
  const [pushState, setPushState] = useState('idle'); // 'idle' | 'sending' | 'confirmed'

  if (!equipment) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">Equipment not found: {areaId}</p>
      </div>
    );
  }

  const manipulatedVars = equipment.manipulatedVars || [];
  const processParams = equipment.processParams || [];
  const outputParams = equipment.outputParams || [];
  const rawMaterials = equipment.rawMaterials || [];
  const equipmentColor = getEquipmentColor(areaId);

  // Select top 8-10 process parameters (mix of PVs and MVs)
  const topProcessParams = useMemo(() => {
    const combined = [...processParams, ...manipulatedVars.slice(0, 5)];
    return combined.slice(0, 10);
  }, [processParams, manipulatedVars]);

  // Generate AI analysis
  const aiAnalysis = useMemo(() => {
    return generateAiAnalysis(areaId, manipulatedVars, processParams);
  }, [areaId, manipulatedVars, processParams]);

  // Calculate output status with generic categorization
  const outputStatus = useMemo(() => {
    const grouped = {
      throughput: [],
      quality: [],
      cost: [],
    };

    if (areaId === 'CO') {
      grouped.throughput = outputParams.filter(p =>
        p.name?.includes('Production') || p.name?.includes('Push')
      );
      grouped.quality = outputParams.filter(p =>
        p.name?.includes('CSR') || p.name?.includes('M40') || p.name?.includes('CRI')
      );
      grouped.cost = outputParams.filter(p =>
        p.name?.includes('Cost') || p.name?.includes('Coke')
      );
    } else if (areaId === 'BF') {
      grouped.throughput = outputParams.filter(p =>
        p.name?.includes('Production') || p.name?.includes('HM')
      );
      grouped.quality = outputParams.filter(p =>
        p.name?.includes('Silicon') || p.name?.includes('Sulfur') || p.name?.includes('Si')
      );
      grouped.cost = outputParams.filter(p =>
        p.name?.includes('Temperature') || p.name?.includes('Slag') || p.name?.includes('Gas')
      );
    } else {
      // Generic categorization for any equipment
      grouped.throughput = outputParams.filter(p =>
        p.name?.includes('Production') || p.name?.includes('Throughput') || p.name?.includes('Rate')
      );
      grouped.quality = outputParams.filter(p =>
        p.name?.includes('Quality') || p.name?.includes('Index') || p.name?.includes('Content')
      );
      grouped.cost = outputParams.filter(p =>
        p.name?.includes('Cost') || p.name?.includes('Efficiency') || p.name?.includes('Temperature')
      );
    }

    return grouped;
  }, [outputParams, areaId]);

  const toggleMvAcceptance = (tag) => {
    const newSet = new Set(acceptedMvs);
    if (newSet.has(tag)) {
      newSet.delete(tag);
    } else {
      newSet.add(tag);
    }
    setAcceptedMvs(newSet);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      {/* Sticky header with TabNavigation */}
      <div className="sticky top-0 z-40 bg-gray-50 pb-6">
        <TabNavigation activeTab="cruise" />
      </div>

      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: STATUS_BG[aiAnalysis.deviations.length > 0 ? 'amber' : 'green'] }}
          >
            <Gauge size={28} color={equipmentColor} />
          </div>
          <div>
            <h1 className="text-4xl font-bold" style={{ color: PURPLE.rich }}>
              Cruise Control Optimization
            </h1>
            <p className="text-sm text-gray-600">
              {equipment.name} - AI-Powered Real-Time Control
            </p>
          </div>
        </div>
      </div>

      {/* 3-Panel Layout: Left (Raw Materials) | Center (Process Gauges) | Right (Output) */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        {/* PANEL 1: INPUT RAW MATERIALS (25%) */}
        <div className="col-span-3">
          <div
            className="rounded-lg p-6 h-full"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(45,45,61,0.08)',
              border: `1px solid ${PURPLE.soft}`,
            }}
          >
            <h2 className="text-lg font-bold mb-4" style={{ color: PURPLE.rich }}>
              Input Raw Materials
            </h2>

            <div className="space-y-3">
              {rawMaterials.length > 0 ? (
                rawMaterials.map((material) => {
                  const status =
                    Math.abs(material.value - material.target) / material.target < 0.05
                      ? 'green'
                      : 'amber';
                  return (
                    <div
                      key={material.tag}
                      className="p-3 rounded-lg"
                      style={{
                        backgroundColor: STATUS_BG[status],
                        border: `1px solid ${STATUS_COLORS[status]}`,
                      }}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-xs font-semibold text-gray-900">{material.name}</p>
                        <span
                          className="text-xs font-bold px-1.5 py-0.5 rounded text-white"
                          style={{ backgroundColor: STATUS_COLORS[status] }}
                        >
                          {status === 'green' ? 'OK' : 'ADJUST'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <p
                            className="text-sm font-bold"
                            style={{ color: equipmentColor }}
                          >
                            {formatNumber(material.value, 1)}%
                          </p>
                          <p className="text-xs text-gray-600">
                            Target: {formatNumber(material.target, 1)}%
                          </p>
                        </div>
                        <div className="text-right text-xs text-gray-600">
                          Range: {material.min}-{material.max}%
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-gray-600 py-4">No raw materials data</p>
              )}
            </div>
          </div>
        </div>

        {/* PANEL 2: PROCESS PARAMETERS WITH GAUGES (50%) */}
        <div className="col-span-6">
          <div
            className="rounded-lg p-6 h-full"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(45,45,61,0.08)',
              border: `1px solid ${PURPLE.soft}`,
            }}
          >
            <h2 className="text-lg font-bold mb-6" style={{ color: PURPLE.rich }}>
              Key Process Parameters
            </h2>

            {/* Grid of gauges */}
            {topProcessParams.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-6">
                  {topProcessParams.map((param) => {
                    const isMV = manipulatedVars.some(mv => mv.tag === param.tag);
                    return (
                      <div key={param.tag}>
                        <ProcessGauge
                          name={param.name}
                          current={param.value}
                          target={param.target}
                          min={param.min}
                          max={param.max}
                          unit={param.unit}
                          isMV={isMV}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-6 pt-4 border-t border-gray-200 flex gap-6 text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: PURPLE.deep }}
                    />
                    <span className="text-gray-700">Process Variable (PV)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: PURPLE.vivid }}
                    >
                      MV
                    </span>
                    <span className="text-gray-700">Manipulated Variable</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-gray-600 py-8">No process parameters data</p>
            )}
          </div>
        </div>

        {/* PANEL 3: OUTPUT PERFORMANCE (25%) */}
        <div className="col-span-3">
          <div
            className="rounded-lg p-6 h-full"
            style={{
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(45,45,61,0.08)',
              border: `1px solid ${PURPLE.soft}`,
            }}
          >
            <h2 className="text-lg font-bold mb-4" style={{ color: PURPLE.rich }}>
              Output Performance
            </h2>

            <div className="space-y-4">
              {/* Throughput */}
              {outputStatus.throughput.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    Throughput
                  </p>
                  {outputStatus.throughput.map((param) => {
                    const status = getKpiStatus(param.value, param.target);
                    return (
                      <div
                        key={param.tag}
                        className="p-2 rounded mb-1 bg-gray-50"
                        style={{
                          borderLeft: `3px solid ${STATUS_COLORS[status]}`,
                        }}
                      >
                        <p className="text-xs text-gray-600">{param.name}</p>
                        <p
                          className="text-sm font-bold"
                          style={{ color: STATUS_COLORS[status] }}
                        >
                          {formatNumber(param.value, 0)} / {formatNumber(param.target, 0)} {param.unit}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Quality */}
              {outputStatus.quality.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    Quality
                  </p>
                  {outputStatus.quality.map((param) => {
                    const status = getKpiStatus(param.value, param.target);
                    return (
                      <div
                        key={param.tag}
                        className="p-2 rounded mb-1 bg-gray-50"
                        style={{
                          borderLeft: `3px solid ${STATUS_COLORS[status]}`,
                        }}
                      >
                        <p className="text-xs text-gray-600">{param.name}</p>
                        <p
                          className="text-sm font-bold"
                          style={{ color: STATUS_COLORS[status] }}
                        >
                          {formatNumber(param.value, 2)} {param.unit}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Efficiency */}
              {outputStatus.cost.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    Efficiency
                  </p>
                  {outputStatus.cost.map((param) => {
                    const status = getKpiStatus(param.value, param.target);
                    return (
                      <div
                        key={param.tag}
                        className="p-2 rounded mb-1 bg-gray-50"
                        style={{
                          borderLeft: `3px solid ${STATUS_COLORS[status]}`,
                        }}
                      >
                        <p className="text-xs text-gray-600">{param.name}</p>
                        <p
                          className="text-sm font-bold"
                          style={{ color: STATUS_COLORS[status] }}
                        >
                          {formatNumber(param.value, 0)} {param.unit}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {outputStatus.throughput.length === 0 &&
                outputStatus.quality.length === 0 &&
                outputStatus.cost.length === 0 && (
                  <p className="text-xs text-gray-600 py-4">No output parameters data</p>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* ANALYSIS SECTION (Full Width) */}
      <div
        className="rounded-lg p-8"
        style={{
          backgroundColor: '#FFFFFF',
          boxShadow: '0 2px 8px rgba(45,45,61,0.08)',
          border: `1px solid ${PURPLE.soft}`,
        }}
      >
        <h2 className="text-2xl font-bold mb-8" style={{ color: PURPLE.rich }}>
          AI Analysis & Recommendations
        </h2>

        <div className="grid grid-cols-3 gap-8">
          {/* Section 1: Current Challenge */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={20} color={STATUS_COLORS.amber} />
              <h3 className="text-lg font-semibold text-gray-900">Current Challenge</h3>
            </div>
            <div
              className="p-4 rounded-lg border-l-4"
              style={{
                backgroundColor: STATUS_BG.amber,
                borderColor: STATUS_COLORS.amber,
              }}
            >
              {aiAnalysis.deviations.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-800 font-medium">{aiAnalysis.rootCause}</p>
                  <div className="text-xs text-gray-700 space-y-1">
                    {aiAnalysis.deviations.slice(0, 2).map((dev, idx) => (
                      <p key={idx}>
                        <strong>{dev.param}:</strong> {formatNumber(dev.current, 1)}
                        {dev.unit} vs {formatNumber(dev.target, 1)}
                        {dev.unit}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-800">
                  All parameters within target range. System operating nominally.
                </p>
              )}
            </div>
          </div>

          {/* Section 2: Recommendation */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={20} color={PURPLE.vivid} />
              <h3 className="text-lg font-semibold text-gray-900">Recommendation</h3>
            </div>
            <div
              className="p-4 rounded-lg border-l-4"
              style={{
                backgroundColor: '#f3e8ff',
                borderColor: PURPLE.vivid,
              }}
            >
              {aiAnalysis.recommendations.length > 0 ? (
                <ul className="space-y-2 text-sm text-gray-800">
                  {aiAnalysis.recommendations.slice(0, 3).map((rec, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span style={{ color: PURPLE.vivid }}>✓</span>
                      <span className="font-medium">{rec.action}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-800">
                  No immediate adjustments required. Continue monitoring.
                </p>
              )}
            </div>
          </div>

          {/* Section 3: Expected Impact */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={20} color={STATUS_COLORS.green} />
              <h3 className="text-lg font-semibold text-gray-900">Expected Impact</h3>
            </div>
            <div
              className="p-4 rounded-lg border-l-4"
              style={{
                backgroundColor: STATUS_BG.green,
                borderColor: STATUS_COLORS.green,
              }}
            >
              {aiAnalysis.deviations.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-sm">
                    <p className="text-xs text-gray-700">Daily Cost Savings</p>
                    <p className="text-2xl font-bold" style={{ color: STATUS_COLORS.green }}>
                      {formatCurrency(aiAnalysis.expectedSavings / 1000, true)}
                    </p>
                  </div>
                  <p className="text-xs text-gray-700">
                    Annual value: {formatCurrency(aiAnalysis.expectedSavings * 365 / 1000, true)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-800">
                  System optimized. Continue monitoring for changes.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Add CSS for pulse animation */}
        <style>{pulseStyle}</style>

        {/* Action Button - Accept & Push to DCS */}
        {aiAnalysis.deviations.length > 0 && acceptedMvs.size === 0 && pushState === 'idle' && (
          <div className="mt-8 pt-8 border-t border-gray-200 flex gap-4">
            <button
              onClick={() => {
                setPushState('sending');
                manipulatedVars.forEach(mv => {
                  if (aiAnalysis.deviations.some(d => d.param === mv.name)) {
                    toggleMvAcceptance(mv.tag);
                  }
                });
                // After 2 seconds, show confirmed state
                setTimeout(() => {
                  setPushState('confirmed');
                }, 2000);
              }}
              className="flex-1 max-w-md px-6 py-3 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90"
              style={{
                backgroundColor: PURPLE.vivid,
                boxShadow: `0 4px 12px ${PURPLE.vivid}4d`,
              }}
            >
              <Send size={18} />
              Accept & Push to DCS
            </button>
            <p className="flex-1 text-sm text-gray-600 flex items-center">
              Push these adjustments to the Distributed Control System for automatic implementation
            </p>
          </div>
        )}

        {/* Sending State - Pulsing Animation */}
        {pushState === 'sending' && (
          <div
            className="mt-8 pt-8 border-t-2 flex items-center gap-3 p-4 rounded-lg pulse-animation"
            style={{
              borderColor: PURPLE.vivid,
              backgroundColor: '#f3e8ff',
            }}
          >
            <div className="animate-spin">
              <Send size={20} color={PURPLE.vivid} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Sending to DCS...</p>
              <p className="text-sm text-gray-600">
                Transmitting {acceptedMvs.size} adjustment{acceptedMvs.size !== 1 ? 's' : ''} to
                control system
              </p>
            </div>
          </div>
        )}

        {/* Confirmed State - Success Checkmark */}
        {pushState === 'confirmed' && (
          <div
            className="mt-8 pt-8 border-t-2 flex items-center gap-3 p-4 rounded-lg"
            style={{
              borderColor: STATUS_COLORS.green,
              backgroundColor: STATUS_BG.green,
            }}
          >
            <CheckCircle size={20} color={STATUS_COLORS.green} />
            <div>
              <p className="font-semibold text-gray-900">
                {acceptedMvs.size} adjustment{acceptedMvs.size !== 1 ? 's' : ''} pushed to DCS
              </p>
              <p className="text-sm text-gray-600">
                Successfully transmitted to control system and confirmed
              </p>
            </div>
          </div>
        )}

        {/* Staged State - Awaiting Confirmation */}
        {acceptedMvs.size > 0 && pushState === 'idle' && (
          <div
            className="mt-8 pt-8 border-t-2 flex items-center gap-3 p-4 rounded-lg"
            style={{
              borderColor: PURPLE.vivid,
              backgroundColor: '#f3e8ff',
            }}
          >
            <CheckCircle size={20} color={PURPLE.vivid} />
            <div>
              <p className="font-semibold text-gray-900">
                {acceptedMvs.size} adjustment{acceptedMvs.size !== 1 ? 's' : ''} staged for DCS
                push
              </p>
              <p className="text-sm text-gray-600">
                Ready to send to control system when confirmed by operator
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CruiseControl;
