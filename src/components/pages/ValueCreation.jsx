import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  TrendingUp, Brain, Target, ArrowUpRight, CheckCircle, ChevronDown, ChevronUp, Calendar
} from 'lucide-react';
import { valueTree, getEquipmentModels } from '../../data/valueTree.js';
import { models, getTotalPortfolioValue } from '../../data/modelRegistry.js';
import { formatCurrency, formatPercent, formatNumber } from '../../utils/formatters.js';
import { STATUS_COLORS, EQUIPMENT_COLORS, CHART_COLORS, PURPLE } from '../../utils/colors.js';
import StatusBadge from '../shared/StatusBadge.jsx';

const ValueCreation = () => {
  const [sortColumn, setSortColumn] = useState('annualValue');
  const [sortAsc, setSortAsc] = useState(false);
  const [expandedEquipment, setExpandedEquipment] = useState('BF');

  // Compute total portfolio value dynamically
  const totalPortfolioValue = getTotalPortfolioValue();
  const totalModelCount = models.length;

  // Prepare waterfall chart data
  const waterfallData = useMemo(() => {
    const equipmentList = [
      { id: 'BF', name: 'Blast Furnace', value: valueTree.equipment.BF.value },
      { id: 'CO', name: 'Coke Oven', value: valueTree.equipment.CO.value },
      { id: 'SP', name: 'Sinter Plant', value: valueTree.equipment.SP.value },
      { id: 'BOF', name: 'Basic Oxygen Furnace', value: valueTree.equipment.BOF.value },
      { id: 'CC', name: 'Continuous Casting', value: valueTree.equipment.CC.value },
      { id: 'LF', name: 'Ladle Furnace', value: valueTree.equipment.LF.value },
      { id: 'PP', name: 'Pellet Plant', value: valueTree.equipment.PP.value },
      { id: 'UTL', name: 'Utilities', value: valueTree.equipment.UTL.value },
    ];

    let cumulative = 0;
    return equipmentList.map((equip) => {
      const data = {
        name: equip.name.split(' ')[0],
        [equip.name]: equip.value,
        cumulative: cumulative + equip.value,
        actualValue: equip.value,
      };
      cumulative += equip.value;
      return data;
    });
  }, []);

  // Prepare value by type data (pie chart)
  const valueByType = useMemo(() => {
    const typeMap = {};
    models.forEach((model) => {
      if (model.annualValue !== null) {
        typeMap[model.type] = (typeMap[model.type] || 0) + model.annualValue;
      }
    });

    return Object.entries(typeMap).map(([type, value]) => ({
      name:
        type.charAt(0).toUpperCase() +
        type
          .slice(1)
          .replace(/-/g, ' ')
          .replace(/([a-z])([A-Z])/g, '$1 $2'),
      value: parseFloat(value.toFixed(1)),
      type,
    }));
  }, []);

  // Sorted models for table
  const sortedModels = useMemo(() => {
    const sorted = [...models].sort((a, b) => {
      const aVal = a[sortColumn] ?? 0;
      const bVal = b[sortColumn] ?? 0;
      return sortAsc ? aVal - bVal : bVal - aVal;
    });
    return sorted;
  }, [sortColumn, sortAsc]);

  // Equipment breakdown with models
  const equipmentBreakdown = useMemo(() => {
    return Object.entries(valueTree.equipment).map(([id, equip]) => ({
      id,
      ...equip,
      models: models.filter((m) => m.equipment === id),
    }));
  }, []);

  // KPI waterfall data
  const kpiWaterfallData = valueTree.kpiWaterfall.improvements;

  // Implementation timeline phases
  const timelinePhases = [
    { phase: 'Phase 1: Foundation', duration: '0-3 months', status: 'completed', items: ['Data integration', 'Model validation', 'Pilot deployment'] },
    { phase: 'Phase 2: Scale-up', duration: '3-6 months', status: 'in-progress', items: ['Full deployment', 'Team training', 'Optimization'] },
    { phase: 'Phase 3: Optimization', duration: '6-12 months', status: 'pending', items: ['Advanced models', 'Cross-asset integration', 'Continuous improvement'] },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F4F3F7' }}>
      {/* Header */}
      <div className="border-b sticky top-0 z-10" style={{ backgroundColor: '#FFFFFF', borderColor: '#8E8EA0' }}>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-semibold"
              style={{ backgroundColor: PURPLE.deep }}
            >
              <TrendingUp size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: PURPLE.deep }}>AI Portfolio Value Dashboard</h1>
              <p style={{ color: '#8E8EA0' }} className="text-sm">Plant-wide AI/ML model value creation and impact</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 pb-12">
        {/* Total Portfolio Value Hero Card */}
        <div className="rounded-lg p-8 mb-8 shadow-md text-white" style={{ background: PURPLE.vivid }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="text-sm opacity-90 mb-2">Total Portfolio Value</p>
              <p className="text-4xl font-bold">{formatCurrency(totalPortfolioValue * 10000000, true)}</p>
              <p className="text-xs opacity-75 mt-2">Annual value across all models</p>
            </div>
            <div>
              <p className="text-sm opacity-90 mb-2">Active Models</p>
              <p className="text-4xl font-bold">{totalModelCount}</p>
              <p className="text-xs opacity-75 mt-2">AI/ML models in production</p>
            </div>
            <div>
              <p className="text-sm opacity-90 mb-2">Average Accuracy</p>
              <p className="text-4xl font-bold">
                {formatPercent(
                  models.reduce((sum, m) => sum + (m.accuracy || 0), 0) / models.length,
                  0
                )}
              </p>
              <p className="text-xs opacity-75 mt-2">Weighted model accuracy</p>
            </div>
          </div>
        </div>

        {/* Value by Equipment & Type Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Equipment Waterfall */}
          <div className="rounded-lg p-6 shadow-md" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid ${PURPLE.deep}` }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>Value by Equipment</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={waterfallData} margin={{ top: 5, right: 20, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D5F5" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} stroke={PURPLE.rich} />
                <YAxis stroke={PURPLE.rich} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${PURPLE.soft}`,
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="actualValue" fill={PURPLE.deep} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Value by Type Pie */}
          <div className="rounded-lg p-6 shadow-md" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid #00B4A0` }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>Value by Model Type</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={valueByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name} ${formatCurrency(value * 10000000, true)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {valueByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${PURPLE.soft}`,
                    borderRadius: '8px',
                  }}
                  formatter={(value) => formatCurrency(value * 10000000, true)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* KPI Waterfall */}
        <div className="rounded-lg p-6 shadow-md mb-8" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid ${PURPLE.medium}` }}>
          <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>
            {valueTree.kpiWaterfall.title}
          </h2>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={kpiWaterfallData} margin={{ top: 5, right: 20, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D5F5" />
              <XAxis dataKey="label" angle={-45} textAnchor="end" height={100} stroke={PURPLE.rich} />
              <YAxis stroke={PURPLE.rich} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PURPLE.soft}`,
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="cumulative" fill={PURPLE.deep} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs mt-4" style={{ color: '#8E8EA0' }}>
            Coke Rate Optimization (kg/THM): {valueTree.kpiWaterfall.baseline} → {valueTree.kpiWaterfall.target}
          </p>
        </div>

        {/* Equipment Breakdown Expandable Cards */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>Equipment Breakdown</h2>
          <div className="space-y-3">
            {equipmentBreakdown.map((equip) => {
              const isExpanded = expandedEquipment === equip.id;
              const bgColor = EQUIPMENT_COLORS[equip.id] || '#8E8EA0';

              return (
                <div key={equip.id} className="rounded-lg shadow-md overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
                  {/* Equipment Header */}
                  <div
                    className="p-4 cursor-pointer flex items-center justify-between transition-opacity hover:opacity-80"
                    style={{ backgroundColor: bgColor, color: 'white' }}
                    onClick={() => setExpandedEquipment(isExpanded ? null : equip.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Brain size={20} />
                      <div>
                        <h3 className="font-semibold">{equip.name}</h3>
                        <p className="text-xs opacity-80">{equip.models.length} models • {formatCurrency(equip.value * 10000000, true)}</p>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>

                  {/* Models Detail */}
                  {isExpanded && equip.models.length > 0 && (
                    <div className="border-t p-4" style={{ borderColor: '#E8D5F5' }}>
                      <div className="space-y-3">
                        {equip.models.map((model) => (
                          <div key={model.id} className="flex items-start justify-between pb-3" style={{ borderBottom: `1px solid #E8D5F5` }}>
                            <div className="flex-1">
                              <p className="text-sm font-medium" style={{ color: PURPLE.deep }}>{model.name}</p>
                              <p className="text-xs" style={{ color: '#8E8EA0' }}>{model.description?.substring(0, 100)}...</p>
                            </div>
                            <div className="text-right ml-4">
                              <p className="font-semibold" style={{ color: PURPLE.deep }}>
                                {formatCurrency(model.annualValue * 10000000, true)}
                              </p>
                              <StatusBadge status={model.status === 'active' ? 'green' : 'amber'} size="sm" label={model.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {isExpanded && equip.models.length === 0 && (
                    <div className="p-4 text-center" style={{ color: '#8E8EA0' }}>
                      <p className="text-sm">No models deployed yet</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Implementation Timeline */}
        <div className="rounded-lg p-6 shadow-md mb-8" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid #D4A843` }}>
          <div className="flex items-center gap-2 mb-6">
            <Calendar size={20} style={{ color: PURPLE.vivid }} />
            <h2 className="text-lg font-semibold" style={{ color: PURPLE.deep }}>Implementation Timeline</h2>
          </div>

          <div className="space-y-4">
            {timelinePhases.map((phase, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{
                      backgroundColor:
                        phase.status === 'completed'
                          ? '#00B4A0'
                          : phase.status === 'in-progress'
                          ? PURPLE.vivid
                          : '#8E8EA0',
                    }}
                  >
                    {idx + 1}
                  </div>
                  {idx < timelinePhases.length - 1 && (
                    <div
                      className="w-1 flex-1 mt-2"
                      style={{
                        backgroundColor:
                          phase.status === 'completed' ? '#00B4A0' : phase.status === 'in-progress' ? PURPLE.vivid : '#E8D5F5',
                        minHeight: '60px',
                      }}
                    />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold" style={{ color: PURPLE.deep }}>{phase.phase}</h3>
                      <p className="text-sm" style={{ color: '#8E8EA0' }}>{phase.duration}</p>
                    </div>
                    <StatusBadge
                      status={phase.status === 'completed' ? 'green' : phase.status === 'in-progress' ? 'amber' : 'neutral'}
                      size="sm"
                      label={phase.status}
                    />
                  </div>
                  <ul className="mt-2 space-y-1">
                    {phase.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="text-sm" style={{ color: '#8E8EA0' }}>
                        <CheckCircle size={14} className="inline mr-2" style={{ color: '#00B4A0' }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complete Model Registry Table */}
        <div className="rounded-lg shadow-md overflow-hidden" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid ${PURPLE.vivid}` }}>
          <div className="p-6 border-b" style={{ borderColor: '#E8D5F5' }}>
            <h2 className="text-lg font-semibold" style={{ color: PURPLE.deep }}>Complete Model Registry ({totalModelCount} Models)</h2>
            <p className="text-sm" style={{ color: '#8E8EA0' }} className="mt-1">All AI/ML models across the portfolio</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ backgroundColor: '#F4F3F7', borderBottom: `2px solid #8E8EA0` }}>
                <tr>
                  <th className="text-left py-4 px-6" style={{ color: PURPLE.deep, fontWeight: 600 }}>Model Name</th>
                  <th
                    className="text-left py-4 px-6 cursor-pointer hover:bg-purple-100"
                    style={{ color: PURPLE.deep, fontWeight: 600 }}
                    onClick={() => {
                      setSortColumn('annualValue');
                      setSortAsc(!sortAsc);
                    }}
                  >
                    Annual Value {sortColumn === 'annualValue' && (sortAsc ? '↑' : '↓')}
                  </th>
                  <th className="text-left py-4 px-6" style={{ color: PURPLE.deep, fontWeight: 600 }}>Equipment</th>
                  <th className="text-left py-4 px-6" style={{ color: PURPLE.deep, fontWeight: 600 }}>Type</th>
                  <th
                    className="text-left py-4 px-6 cursor-pointer hover:bg-purple-100"
                    style={{ color: PURPLE.deep, fontWeight: 600 }}
                    onClick={() => {
                      setSortColumn('accuracy');
                      setSortAsc(!sortAsc);
                    }}
                  >
                    Accuracy {sortColumn === 'accuracy' && (sortAsc ? '↑' : '↓')}
                  </th>
                  <th className="text-left py-4 px-6" style={{ color: PURPLE.deep, fontWeight: 600 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedModels.map((model, idx) => (
                  <tr
                    key={model.id}
                    style={{
                      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F4F3F7',
                      borderBottom: `1px solid #E8D5F5`,
                    }}
                  >
                    <td className="py-4 px-6">
                      <p className="font-medium" style={{ color: PURPLE.deep }}>{model.name}</p>
                      <p className="text-xs" style={{ color: '#8E8EA0' }}>{model.id}</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-semibold" style={{ color: PURPLE.deep }}>
                        {formatCurrency(model.annualValue * 10000000, true)}
                      </p>
                    </td>
                    <td className="py-4 px-6" style={{ color: '#8E8EA0' }}>{model.equipment}</td>
                    <td className="py-4 px-6" style={{ color: '#8E8EA0' }}>
                      <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: '#E8D5F5', color: PURPLE.deep }}>
                        {model.type}
                      </span>
                    </td>
                    <td className="py-4 px-6" style={{ color: PURPLE.deep, fontWeight: 500 }}>
                      {formatPercent(model.accuracy, 1)}
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={model.status === 'active' ? 'green' : 'amber'} size="sm" label={model.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="rounded-lg p-4 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Total Models</p>
            <p className="text-2xl font-bold mt-2" style={{ color: PURPLE.deep }}>{totalModelCount}</p>
          </div>
          <div className="rounded-lg p-4 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Active Models</p>
            <p className="text-2xl font-bold mt-2" style={{ color: '#00B4A0' }}>
              {models.filter(m => m.status === 'active').length}
            </p>
          </div>
          <div className="rounded-lg p-4 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Avg Accuracy</p>
            <p className="text-2xl font-bold mt-2" style={{ color: PURPLE.deep }}>
              {formatPercent(models.reduce((sum, m) => sum + (m.accuracy || 0), 0) / models.length, 0)}
            </p>
          </div>
          <div className="rounded-lg p-4 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Portfolio Value</p>
            <p className="text-xl font-bold mt-2" style={{ color: PURPLE.vivid }}>
              {formatCurrency(totalPortfolioValue * 10000000, true)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValueCreation;
