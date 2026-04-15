import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Factory, TrendingUp, TrendingDown, Shield, Zap, Activity, Brain, ChevronRight, BarChart3 } from 'lucide-react';
import MetricHero from '../shared/MetricHero';
import StatusBadge from '../shared/StatusBadge';
import KpiCard from '../shared/KpiCard';
import { usePlantContext } from '../../context/PlantContext';
import { plantData, plantMeta, getStatus, computeMtdKpi } from '../../data/plantData';
import { equipmentGroups } from '../../data/equipmentData';
import { models } from '../../data/modelRegistry';
import { formatNumber, formatCurrency } from '../../utils/formatters';
import { PURPLE, STATUS_COLORS, getStatusColor } from '../../utils/colors';

const PlantScorecard = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('day');

  // Get current KPI values based on view mode
  const getDisplayValue = (kpiKey) => {
    const kpi = plantData[kpiKey];
    if (!kpi) return null;

    if (viewMode === 'mtd') {
      return computeMtdKpi(kpi);
    } else {
      return {
        value: kpi.value,
        unit: kpi.unit,
        target: kpi.target,
        status: kpi.status,
      };
    }
  };

  // Hero metrics (Production, Finished Steel, Conversion Cost, OEE)
  const heroMetrics = useMemo(() => {
    const prod = getDisplayValue('production');
    const fs = getDisplayValue('finishedSteel');
    const cc = getDisplayValue('conversionCost');
    const oee = getDisplayValue('oee');

    return {
      production: {
        title: 'Production',
        value: prod?.value,
        unit: prod?.unit,
        target: prod?.target,
        trend: plantData.production.trend,
        status: prod?.status,
        isLowerBetter: false,
      },
      finishedSteel: {
        title: 'Finished Steel',
        value: fs?.value,
        unit: fs?.unit,
        target: fs?.target,
        trend: plantData.finishedSteel.trend,
        status: fs?.status,
        isLowerBetter: false,
      },
      conversionCost: {
        title: 'Conversion Cost',
        value: cc?.value,
        unit: cc?.unit,
        target: cc?.target,
        trend: plantData.conversionCost.trend,
        status: cc?.status,
        isLowerBetter: true,
      },
      oee: {
        title: 'OEE',
        value: oee?.value,
        unit: oee?.unit,
        target: oee?.target,
        trend: plantData.oee.trend,
        status: oee?.status,
        isLowerBetter: false,
      },
    };
  }, [viewMode]);

  // 7 KPI cards
  const kpiCards = useMemo(() => {
    return [
      {
        key: 'quality',
        title: 'Quality',
        icon: '✓',
      },
      {
        key: 'safety',
        title: 'Safety',
        icon: '🛡',
      },
      {
        key: 'energy',
        title: 'Energy',
        icon: '⚡',
      },
      {
        key: 'availability',
        title: 'Availability',
        icon: '📊',
      },
      {
        key: 'throughputVsPlan',
        title: 'Throughput vs Plan',
        icon: '🎯',
      },
      {
        key: 'oee',
        title: 'OEE',
        icon: '🔧',
      },
      {
        key: 'finishedSteel',
        title: 'Finished Steel',
        icon: '📦',
      },
    ];
  }, []);

  // Equipment health grid
  const equipmentCards = useMemo(() => {
    return equipmentGroups.map((eq) => {
      const prodKpi = eq.kpis?.production;
      const status = getStatus(prodKpi?.value, prodKpi?.target, false);
      const activeModels = models.filter((m) => m.equipment === eq.id && m.status === 'active').length;

      return {
        id: eq.id,
        name: eq.name,
        shortName: eq.shortName,
        productionValue: prodKpi?.value || 0,
        productionUnit: prodKpi?.unit || 'T/day',
        status,
        activeModels,
      };
    });
  }, []);

  // AI Portfolio summary
  const aiPortfolio = useMemo(() => {
    const totalModels = models.length;
    const activeModels = models.filter((m) => m.status === 'active').length;
    const totalValue = models.reduce((sum, m) => sum + (m.annualValue || 0), 0);

    // Breakdown by equipment
    const breakdown = {};
    models.forEach((m) => {
      if (!breakdown[m.equipment]) {
        breakdown[m.equipment] = { count: 0, value: 0 };
      }
      breakdown[m.equipment].count += 1;
      breakdown[m.equipment].value += m.annualValue || 0;
    });

    return {
      totalModels,
      activeModels,
      totalValue,
      breakdown,
    };
  }, []);

  // Production trend chart data
  const productionTrendData = useMemo(() => {
    const data = [];
    const dailyData = plantData.production.dailyData || [];

    for (let day = 1; day <= 30; day++) {
      const dayData = dailyData.find((d) => d.day === day);
      data.push({
        day: `Day ${day}`,
        actual: dayData?.value || 10250,
        plan: plantData.productionPlan.dailyPlan,
      });
    }

    return data;
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 p-6 lg:p-8">
      {/* Header with Day/MTD toggle */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold" style={{ color: PURPLE.deep }}>
            Plant Scorecard
          </h1>
          <p className="text-steel-500 mt-2">
            {plantMeta.name} — {plantMeta.capacity}, {plantMeta.location}
          </p>
        </div>

        {/* Day/MTD Toggle */}
        <div
          className="flex items-center rounded-lg p-1"
          style={{ backgroundColor: PURPLE.soft }}
        >
          {['day', 'mtd'].map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className="px-4 py-2 rounded font-medium transition-all"
              style={{
                backgroundColor: viewMode === mode ? PURPLE.deep : 'transparent',
                color: viewMode === mode ? '#FFFFFF' : PURPLE.deep,
              }}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Hero metrics row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Object.entries(heroMetrics).map(([key, metric]) => (
          <div
            key={key}
            className="bg-white rounded-lg shadow-md p-6 border-l-4"
            style={{
              borderColor: getStatusColor(metric.status),
            }}
          >
            <h3
              className="text-xs font-medium uppercase tracking-wide mb-2"
              style={{ color: PURPLE.deep }}
            >
              {metric.title}
            </h3>
            <div className="text-3xl font-bold mb-1" style={{ color: PURPLE.rich }}>
              {formatNumber(metric.value, 1)}
            </div>
            <div className="text-xs text-steel-500 mb-3">{metric.unit}</div>

            {/* Sparkline trend */}
            {metric.trend && metric.trend.length > 0 && (
              <svg className="w-full h-10 mt-2" viewBox="0 0 120 40" preserveAspectRatio="none">
                <polyline
                  points={metric.trend
                    .map((v, i) => {
                      const min = Math.min(...metric.trend);
                      const max = Math.max(...metric.trend);
                      const range = max - min || 1;
                      const y = 35 - ((v - min) / range) * 30;
                      const x = (i / (metric.trend.length - 1)) * 120;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke={getStatusColor(metric.status)}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.6"
                />
              </svg>
            )}
          </div>
        ))}
      </div>

      {/* 7 KPI Cards Grid */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4" style={{ color: PURPLE.deep }}>
          Plant KPIs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((cardDef) => {
            const kpi = plantData[cardDef.key];
            if (!kpi) return null;

            const displayValue = getDisplayValue(cardDef.key);

            return (
              <KpiCard
                key={cardDef.key}
                title={cardDef.title}
                value={displayValue.value}
                unit={displayValue.unit}
                target={displayValue.target}
                trend={kpi.trend}
                status={displayValue.status}
                size="md"
                isLowerBetter={kpi.isLowerBetter}
              />
            );
          })}
        </div>
      </div>

      {/* Equipment Health Grid - 9 equipment cards */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4" style={{ color: PURPLE.deep }}>
          Equipment Health
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-9 gap-3">
          {equipmentCards.map((eq) => (
            <div
              key={eq.id}
              onClick={() => navigate(`/area/${eq.id}`)}
              className="bg-white rounded-lg shadow-sm p-4 cursor-pointer transition-all hover:shadow-md hover:scale-105"
              style={{
                borderTop: `3px solid ${getStatusColor(eq.status)}`,
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold" style={{ color: PURPLE.deep }}>
                    {eq.shortName}
                  </h3>
                  <p className="text-xs text-steel-500 mt-1">{eq.name}</p>
                </div>
              </div>

              <div className="text-lg font-mono font-bold mb-2" style={{ color: PURPLE.rich }}>
                {formatNumber(eq.productionValue, 0)}
              </div>

              <div className="text-xs text-steel-400 mb-3">{eq.productionUnit}</div>

              <div className="flex items-center justify-between">
                <StatusBadge status={eq.status} size="sm" />
                <span className="text-xs font-medium text-steel-600">
                  {eq.activeModels} model{eq.activeModels !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 30-day Production Trend Chart */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4" style={{ color: PURPLE.deep }}>
          30-Day Production Trend
        </h2>
        <div className="bg-white rounded-lg shadow-md p-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={productionTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D5F5" />
              <XAxis dataKey="day" stroke="#8E8EA0" fontSize={12} />
              <YAxis stroke="#8E8EA0" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: `2px solid ${PURPLE.deep}`,
                  borderRadius: '8px',
                }}
                formatter={(value) => formatNumber(value, 0)}
              />
              <ReferenceLine
                dataKey="plan"
                stroke={PURPLE.soft}
                strokeDasharray="5 5"
                name="Plan"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke={PURPLE.deep}
                strokeWidth={2}
                dot={false}
                name="Actual"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Portfolio Summary */}
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-lg shadow-md p-8 border-l-4" style={{ borderColor: PURPLE.vivid }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Brain size={28} style={{ color: PURPLE.vivid }} />
            <h2 className="text-2xl font-bold" style={{ color: PURPLE.deep }}>
              AI Portfolio
            </h2>
          </div>
          <span
            className="text-3xl font-bold"
            style={{ color: PURPLE.vivid }}
          >
            {aiPortfolio.totalModels}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg p-4 border-l-4" style={{ borderColor: STATUS_COLORS.green }}>
            <p className="text-xs text-steel-500 uppercase font-medium">Active Models</p>
            <p className="text-3xl font-bold mt-2" style={{ color: STATUS_COLORS.green }}>
              {aiPortfolio.activeModels}
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 border-l-4" style={{ borderColor: PURPLE.vivid }}>
            <p className="text-xs text-steel-500 uppercase font-medium">Total Annual Value</p>
            <p className="text-2xl font-bold mt-2" style={{ color: PURPLE.vivid }}>
              ₹{formatNumber(aiPortfolio.totalValue, 1)} Cr
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 border-l-4" style={{ borderColor: STATUS_COLORS.amber }}>
            <p className="text-xs text-steel-500 uppercase font-medium">Model Density</p>
            <p className="text-3xl font-bold mt-2" style={{ color: STATUS_COLORS.amber }}>
              {(aiPortfolio.totalModels / 9).toFixed(1)}
            </p>
            <p className="text-xs text-steel-400 mt-1">per equipment</p>
          </div>
        </div>

        {/* Breakdown by equipment */}
        <div>
          <h3 className="text-sm font-bold mb-3" style={{ color: PURPLE.deep }}>
            Breakdown by Equipment
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-2">
            {equipmentGroups.map((eq) => {
              const stats = aiPortfolio.breakdown[eq.id] || { count: 0, value: 0 };
              return (
                <div
                  key={eq.id}
                  className="bg-white rounded p-2 text-center text-xs border"
                  style={{ borderColor: PURPLE.soft }}
                >
                  <p className="font-bold" style={{ color: PURPLE.deep }}>
                    {eq.shortName}
                  </p>
                  <p className="text-lg font-mono font-bold mt-1" style={{ color: PURPLE.vivid }}>
                    {stats.count}
                  </p>
                  <p className="text-xs text-steel-500">models</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlantScorecard;
