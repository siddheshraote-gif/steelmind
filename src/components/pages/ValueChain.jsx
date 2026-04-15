import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Factory, TrendingUp } from 'lucide-react';
import StatusBadge from '../shared/StatusBadge';
import { equipmentGroups } from '../../data/equipmentData';
import { plantData, getStatus, computeMtdKpi } from '../../data/plantData';
import { models } from '../../data/modelRegistry';
import { formatNumber } from '../../utils/formatters';
import { PURPLE, STATUS_COLORS, getStatusColor } from '../../utils/colors';

const ValueChain = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('day');

  // Equipment order in value chain
  const valueChainOrder = [
    { id: 'SP', name: 'Sinter Plant' },
    { id: 'PP', name: 'Pellet Plant' },
    { id: 'CO', name: 'Coke Oven' },
    { id: 'BF', name: 'Blast Furnace' },
    { id: 'BOF', name: 'Basic Oxygen Furnace' },
    { id: 'LF', name: 'Ladle Furnace' },
    { id: 'CC', name: 'Continuous Casting' },
    { id: 'HRM', name: 'Hot Rolling Mill' },
    { id: 'CRM', name: 'Cold Rolling Mill' },
  ];

  // Flow connections with input/output
  const flowConnections = [
    { from: 'SP', to: 'BF', label: 'Sinter', production: 7100 },
    { from: 'PP', to: 'BF', label: 'Pellets', production: 2300 },
    { from: 'CO', to: 'BF', label: 'Coke', production: 4100 },
    { from: 'BF', to: 'BOF', label: 'Hot Metal', production: 6520 },
    { from: 'BOF', to: 'LF', label: 'Crude Steel', production: 6200 },
    { from: 'LF', to: 'CC', label: 'Refined Steel', production: 6200 },
    { from: 'CC', to: 'HRM', label: 'Slab (HR)', production: 3025 },
    { from: 'CC', to: 'CRM', label: 'Slab (CR)', production: 3025 },
  ];

  // Build equipment map
  const equipmentMap = useMemo(() => {
    const map = {};
    equipmentGroups.forEach((eq) => {
      map[eq.id] = eq;
    });
    return map;
  }, []);

  // Get display value based on view mode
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

  // Equipment cards with production data
  const equipmentCards = useMemo(() => {
    return valueChainOrder.map((eqDef) => {
      const eq = equipmentMap[eqDef.id];
      if (!eq) return null;

      const prodKpi = eq.kpis?.production;
      const status = getStatus(prodKpi?.value, prodKpi?.target, false);
      const activeModels = models.filter((m) => m.equipment === eqDef.id && m.status === 'active').length;

      return {
        id: eqDef.id,
        name: eqDef.name,
        shortName: eq.shortName,
        productionValue: prodKpi?.value || 0,
        productionUnit: prodKpi?.unit || 'T/day',
        status,
        activeModels,
      };
    });
  }, [equipmentMap]);

  // Flow visualization positions (9 equipment in a horizontal line)
  const getEquipmentPosition = (index) => {
    const gap = 100 / (valueChainOrder.length + 1);
    return gap * (index + 1);
  };

  // Draw flow line between two equipment
  const renderFlowLine = (fromIndex, toIndex, label, tonnage) => {
    const fromX = getEquipmentPosition(fromIndex);
    const toX = getEquipmentPosition(toIndex);

    return (
      <g key={`flow-${fromIndex}-${toIndex}`}>
        {/* Arrow line */}
        <line
          x1={`${fromX}%`}
          y1="50%"
          x2={`${toX}%`}
          y2="50%"
          stroke={PURPLE.vivid}
          strokeWidth="2"
          markerEnd="url(#arrowhead)"
          opacity="0.6"
        />
        {/* Label */}
        <text
          x={`${(fromX + toX) / 2}%`}
          y="40%"
          textAnchor="middle"
          fontSize="12"
          fill={PURPLE.deep}
          fontWeight="bold"
        >
          {label}
        </text>
        {/* Tonnage */}
        <text
          x={`${(fromX + toX) / 2}%`}
          y="60%"
          textAnchor="middle"
          fontSize="11"
          fill="#8E8EA0"
        >
          {formatNumber(tonnage, 0)} T/day
        </text>
      </g>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 p-6 lg:p-8">
      {/* Header with Day/MTD toggle */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold" style={{ color: PURPLE.deep }}>
            Production Flow
          </h1>
          <p className="text-steel-500 mt-2">Material flow through AISL 4 MTPA integrated steel plant</p>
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

      {/* Flow Schematic */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <div className="space-y-12">
          {/* Input stage: SP, PP, CO feeding into BF */}
          <div>
            <h3 className="text-sm font-bold mb-4" style={{ color: PURPLE.deep }}>
              Raw Material Inputs
            </h3>
            <div className="flex justify-center gap-8 mb-8">
              {['SP', 'PP', 'CO'].map((eqId, idx) => {
                const card = equipmentCards.find((e) => e.id === eqId);
                if (!card) return null;

                return (
                  <div
                    key={eqId}
                    onClick={() => navigate(`/area/${eqId}`)}
                    className="bg-white rounded-lg p-4 shadow-sm cursor-pointer transition-all hover:shadow-md flex-1 max-w-xs border-t-4"
                    style={{
                      borderColor: getStatusColor(card.status),
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-sm" style={{ color: PURPLE.deep }}>
                          {card.shortName}
                        </h4>
                        <p className="text-xs text-steel-500 mt-1">{card.name}</p>
                      </div>
                    </div>

                    <div className="text-2xl font-mono font-bold mb-1" style={{ color: PURPLE.rich }}>
                      {formatNumber(card.productionValue, 0)}
                    </div>

                    <div className="text-xs text-steel-400 mb-3">{card.productionUnit}</div>

                    <div className="flex items-center justify-between">
                      <StatusBadge status={card.status} size="sm" />
                      <span className="text-xs text-steel-600">{card.activeModels} models</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Arrows to BF */}
            <div className="flex justify-center gap-4 mb-6">
              {['SP', 'PP', 'CO'].map((eqId) => (
                <div key={`arrow-${eqId}`} className="flex flex-col items-center">
                  <ArrowRight size={24} style={{ color: PURPLE.vivid, transform: 'rotate(90deg)' }} />
                  <span className="text-xs font-medium mt-1" style={{ color: PURPLE.deep }}>
                    Feed
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Main processing chain: BF → BOF → LF → CC → HRM/CRM */}
          <div>
            <h3 className="text-sm font-bold mb-4" style={{ color: PURPLE.deep }}>
              Processing Chain
            </h3>
            <div className="flex justify-between gap-4 items-center mb-8 overflow-x-auto pb-4">
              {['BF', 'BOF', 'LF', 'CC', 'HRM', 'CRM'].map((eqId, idx) => {
                const card = equipmentCards.find((e) => e.id === eqId);
                if (!card) return null;

                return (
                  <div key={eqId} className="flex flex-col items-center flex-shrink-0">
                    <div
                      onClick={() => navigate(`/area/${eqId}`)}
                      className="bg-white rounded-lg p-4 shadow-sm cursor-pointer transition-all hover:shadow-md border-t-4 w-40"
                      style={{
                        borderColor: getStatusColor(card.status),
                      }}
                    >
                      <h4 className="font-bold text-sm text-center" style={{ color: PURPLE.deep }}>
                        {card.shortName}
                      </h4>
                      <p className="text-xs text-steel-500 mt-1 text-center">{card.name}</p>

                      <div className="text-xl font-mono font-bold mt-2 text-center" style={{ color: PURPLE.rich }}>
                        {formatNumber(card.productionValue, 0)}
                      </div>

                      <div className="text-xs text-steel-400 text-center">{card.productionUnit}</div>

                      <div className="flex items-center justify-center gap-2 mt-3">
                        <StatusBadge status={card.status} size="sm" />
                      </div>

                      <p className="text-xs text-steel-600 text-center mt-2">{card.activeModels} model(s)</p>
                    </div>

                    {/* Arrow to next unit (except last) */}
                    {idx < 5 && (
                      <ArrowRight
                        size={24}
                        className="mt-3"
                        style={{ color: PURPLE.vivid }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Output stage: Finished products */}
          <div>
            <h3 className="text-sm font-bold mb-4" style={{ color: PURPLE.deep }}>
              Finished Products
            </h3>
            <div className="flex justify-center gap-8">
              {['HRM', 'CRM'].map((eqId) => {
                const card = equipmentCards.find((e) => e.id === eqId);
                if (!card) return null;

                return (
                  <div
                    key={eqId}
                    onClick={() => navigate(`/area/${eqId}`)}
                    className="bg-white rounded-lg p-4 shadow-sm cursor-pointer transition-all hover:shadow-md flex-1 max-w-xs border-t-4"
                    style={{
                      borderColor: getStatusColor(card.status),
                    }}
                  >
                    <h4 className="font-bold text-sm" style={{ color: PURPLE.deep }}>
                      {card.shortName}
                    </h4>
                    <p className="text-xs text-steel-500 mt-1">{card.name}</p>

                    <div className="text-2xl font-mono font-bold mt-2 mb-1" style={{ color: PURPLE.rich }}>
                      {formatNumber(card.productionValue, 0)}
                    </div>

                    <div className="text-xs text-steel-400 mb-3">{card.productionUnit}</div>

                    <div className="flex items-center justify-between">
                      <StatusBadge status={card.status} size="sm" />
                      <span className="text-xs text-steel-600">{card.activeModels} models</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderColor: PURPLE.vivid }}>
          <p className="text-xs font-medium uppercase text-steel-500">Daily Production</p>
          <div className="text-4xl font-bold mt-2" style={{ color: PURPLE.deep }}>
            {formatNumber(plantData.production.value, 0)}
          </div>
          <p className="text-sm text-steel-400 mt-1">T/day (target: {formatNumber(plantData.production.target, 0)})</p>
          <p className="text-xs text-steel-600 mt-3">
            Current Month: {formatNumber(plantData.production.mtdActual, 0)} T
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderColor: STATUS_COLORS.teal }}>
          <p className="text-xs font-medium uppercase text-steel-500">Chain Yield</p>
          <div className="text-4xl font-bold mt-2" style={{ color: STATUS_COLORS.teal }}>
            {formatNumber((plantData.finishedSteel.value / plantData.production.value) * 100, 1)}%
          </div>
          <p className="text-sm text-steel-400 mt-1">Finished Steel / Production</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderColor: STATUS_COLORS.green }}>
          <p className="text-xs font-medium uppercase text-steel-500">Throughput vs Plan</p>
          <div className="text-4xl font-bold mt-2" style={{ color: STATUS_COLORS.green }}>
            {formatNumber((plantData.production.value / plantData.production.target) * 100, 1)}%
          </div>
          <p className="text-sm text-steel-400 mt-1">vs Daily Plan</p>
        </div>
      </div>

      {/* Equipment Status Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4" style={{ color: PURPLE.deep }}>
          Equipment Status Summary
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-lg p-4" style={{ backgroundColor: '#e6f9f6' }}>
            <p className="text-xs font-medium uppercase text-green-700">Healthy (Green)</p>
            <p className="text-3xl font-bold mt-2 text-green-700">
              {equipmentCards.filter((e) => e && e.status === 'green').length}
            </p>
            <p className="text-xs text-green-600 mt-2">units operating at target</p>
          </div>

          <div className="rounded-lg p-4" style={{ backgroundColor: '#fdf6e3' }}>
            <p className="text-xs font-medium uppercase text-amber-700">Warning (Amber)</p>
            <p className="text-3xl font-bold mt-2 text-amber-700">
              {equipmentCards.filter((e) => e && e.status === 'amber').length}
            </p>
            <p className="text-xs text-amber-600 mt-2">units near tolerance</p>
          </div>

          <div className="rounded-lg p-4" style={{ backgroundColor: '#fdeaec' }}>
            <p className="text-xs font-medium uppercase text-red-700">Alert (Red)</p>
            <p className="text-3xl font-bold mt-2 text-red-700">
              {equipmentCards.filter((e) => e && e.status === 'red').length}
            </p>
            <p className="text-xs text-red-600 mt-2">units below target</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValueChain;
