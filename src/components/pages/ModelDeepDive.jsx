import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain, TrendingUp, AlertCircle, ArrowRight, BarChart3, Settings, Zap,
  Activity, Target, Shield, ChevronRight, Clock, CheckCircle2, XCircle,
  Gauge, Thermometer, Droplets, Wind, Flame, Box, Layers, GitBranch,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine, AreaChart, Area,
} from 'recharts';
import { getEquipment } from '../../data/equipmentData';
import { getModel, getModelsByEquipment, TYPE_BADGE_COLORS } from '../../data/modelRegistry';
import { getEquipmentColor, PURPLE } from '../../utils/colors';
import { formatNumber, formatPercent } from '../../utils/formatters';
import StatusBadge from '../shared/StatusBadge';
import TabNavigation from '../shared/TabNavigation';

// ═══════════════════════════════════════════════════
// SHARED COMPONENTS
// ═══════════════════════════════════════════════════

const TypeBadge = ({ type }) => {
  const badge = TYPE_BADGE_COLORS[type] || { bg: '#F3F4F6', text: '#374151', label: type };
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-semibold"
      style={{ backgroundColor: badge.bg, color: badge.text }}
    >
      {type}
    </span>
  );
};

const SubTabButton = ({ id, label, icon: Icon, active, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className="flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg transition-all"
    style={
      active
        ? { backgroundColor: PURPLE.deep, color: 'white' }
        : { backgroundColor: 'white', color: '#374151', border: '1px solid #e2e8f0' }
    }
    onMouseEnter={(e) => { if (!active) e.target.style.backgroundColor = '#F3E8FF'; }}
    onMouseLeave={(e) => { if (!active) e.target.style.backgroundColor = 'white'; }}
  >
    {Icon && <Icon size={16} />}
    {label}
  </button>
);

const SectionCard = ({ title, children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-steel-200 p-6 ${className}`}>
    {title && <h3 className="text-lg font-bold text-steel-900 mb-4">{title}</h3>}
    {children}
  </div>
);

// ═══════════════════════════════════════════════════
// MODEL LISTING PAGE (when no modelId)
// ═══════════════════════════════════════════════════

const ModelListingPage = ({ areaId, equipment, models }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-steel-50">
      {/* Header */}
      <div className="bg-white border-b border-steel-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4 mb-2">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
              style={{ backgroundColor: getEquipmentColor(areaId) }}
            >
              <Box size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-steel-900">{equipment.name}</h1>
              <p className="text-sm text-steel-500">{areaId} | {models.length} AI Models</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-steel-200">
        <div className="max-w-7xl mx-auto px-6">
          <TabNavigation activeTab="digital-twin" />
        </div>
      </div>

      {/* Model Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-lg font-bold text-steel-900 mb-6">Available Models</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((model) => (
            <div
              key={model.id}
              className="bg-white rounded-xl border border-steel-200 hover:shadow-lg transition-shadow cursor-pointer p-6"
              onClick={() => navigate(`/area/${areaId}/model/${model.id}`)}
            >
              {/* Type Badge */}
              <div className="flex items-center justify-between mb-3">
                <TypeBadge type={model.type} />
                <StatusBadge
                  status={model.status === 'active' ? 'green' : 'amber'}
                  label={model.status}
                  size="sm"
                />
              </div>

              {/* Model Name */}
              <h3 className="text-lg font-bold text-steel-900 mb-2">{model.name}</h3>

              {/* Description */}
              <p className="text-sm text-steel-600 mb-4 line-clamp-2">{model.description}</p>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-steel-500 uppercase font-semibold">Accuracy</p>
                  <p className="text-lg font-bold text-steel-900">
                    {model.accuracyLabel || formatPercent(model.accuracy, 1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-steel-500 uppercase font-semibold">Annual Value</p>
                  <p className="text-lg font-bold text-green-700">
                    {model.annualValue ? `₹${model.annualValue} Cr` : '—'}
                  </p>
                </div>
              </div>

              {/* Algorithm & Lead Time */}
              <div className="text-xs text-steel-500 space-y-1 mb-4">
                <p><span className="font-semibold">Algorithm:</span> {model.algorithm}</p>
                {model.leadTime && <p><span className="font-semibold">Lead Time:</span> {model.leadTime}</p>}
              </div>

              {/* View Button */}
              <button
                className="w-full py-2 rounded-lg font-semibold text-sm text-white transition-all flex items-center justify-center gap-2"
                style={{ backgroundColor: PURPLE.deep }}
                onMouseEnter={(e) => e.target.style.backgroundColor = PURPLE.rich}
                onMouseLeave={(e) => e.target.style.backgroundColor = PURPLE.deep}
              >
                Explore Model
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>

        {models.length === 0 && (
          <div className="text-center py-12">
            <Box size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-steel-600">No models available for this equipment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════
// OVERVIEW TAB
// ═══════════════════════════════════════════════════

const OverviewTab = ({ model }) => {
  const shapData = (model.shapFeatures || []).map(f => ({
    name: f.feature,
    importance: f.importance,
  }));

  return (
    <div className="space-y-6">
      {/* Description & Context */}
      <SectionCard title="Problem Statement">
        <p className="text-sm text-steel-700 leading-relaxed mb-4">{model.description}</p>
        {model.leadTime && (
          <div className="flex items-center gap-2 text-sm text-purple-700 bg-purple-50 px-3 py-2 rounded-lg w-fit">
            <Clock size={14} />
            <span className="font-semibold">Lead Time:</span> {model.leadTime}
          </div>
        )}
      </SectionCard>

      {/* Causal Chain Visualization */}
      {model.causalChain && model.causalChain.length > 0 && (
        <SectionCard title="Causal Chain">
          <div className="space-y-2">
            {model.causalChain.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                  style={{ backgroundColor: PURPLE.deep }}
                >
                  {idx + 1}
                </div>
                <p className="text-sm text-steel-700">{step}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Variable Registry Table with ISA-101 badges */}
      <SectionCard title="Variable Registry (ISA-101)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-steel-200">
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Parameter</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Tag</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Type</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Unit</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Range</th>
              </tr>
            </thead>
            <tbody>
              {model.inputs.map((input, idx) => (
                <tr key={idx} className="border-b border-steel-100 hover:bg-steel-50">
                  <td className="py-2 px-3 font-medium text-steel-900">{input.name}</td>
                  <td className="py-2 px-3 font-mono text-xs text-steel-600">{input.tag}</td>
                  <td className="py-2 px-3"><TypeBadge type={input.type} /></td>
                  <td className="py-2 px-3 text-steel-600">{input.unit || '—'}</td>
                  <td className="py-2 px-3 text-steel-600">{input.range || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Value Case */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200 p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={18} className="text-green-600" />
            <p className="text-xs text-green-700 font-semibold uppercase">Annual Value</p>
          </div>
          <p className="text-2xl font-bold text-green-900">
            {model.annualValue ? `₹${model.annualValue} Cr` : '—'}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target size={18} className="text-blue-600" />
            <p className="text-xs text-blue-700 font-semibold uppercase">Accuracy</p>
          </div>
          <p className="text-2xl font-bold text-blue-900">
            {model.accuracyLabel || (model.accuracy ? formatPercent(model.accuracy, 1) : '—')}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl border border-purple-200 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Brain size={18} className="text-purple-600" />
            <p className="text-xs text-purple-700 font-semibold uppercase">Algorithm</p>
          </div>
          <p className="text-lg font-bold text-purple-900">{model.algorithm}</p>
        </div>
      </div>

      {/* Physics Equations */}
      {model.physicsEquations && model.physicsEquations.length > 0 && (
        <SectionCard title="Physics Basis">
          <div className="space-y-3">
            {model.physicsEquations.map((eq, idx) => (
              <div key={idx} className="bg-steel-50 rounded-lg p-4">
                <p className="font-mono text-sm text-steel-900 mb-1">{eq.equation}</p>
                <p className="text-xs text-steel-500">{eq.basis}</p>
                {eq.params && <p className="text-xs text-steel-400 mt-1">Params: {eq.params}</p>}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* SHAP Feature Importance */}
      {shapData.length > 0 && (
        <SectionCard title="SHAP Feature Importance">
          <ResponsiveContainer width="100%" height={Math.max(200, shapData.length * 40)}>
            <BarChart data={shapData} layout="vertical" margin={{ left: 160, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" domain={[0, 1]} />
              <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => v.toFixed(2)} />
              <Bar dataKey="importance" fill={PURPLE.deep} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      )}

      {/* AI Recommendations */}
      {model.recommendations && model.recommendations.length > 0 && (
        <SectionCard title="AI Recommendations">
          <div className="space-y-3">
            {model.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-lg border"
                style={{
                  borderColor: rec.priority === 'high' ? '#FCA5A5' : '#FDE68A',
                  backgroundColor: rec.priority === 'high' ? '#FEF2F2' : '#FFFBEB',
                }}
              >
                <AlertCircle
                  size={18}
                  className="flex-shrink-0 mt-0.5"
                  style={{ color: rec.priority === 'high' ? '#DC2626' : '#D97706' }}
                />
                <div>
                  <p className="font-semibold text-steel-900 text-sm">{rec.action}</p>
                  <p className="text-xs text-steel-600 mt-1">{rec.impact}</p>
                </div>
                <span
                  className="ml-auto px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0"
                  style={{
                    backgroundColor: rec.priority === 'high' ? '#FEE2E2' : '#FEF3C7',
                    color: rec.priority === 'high' ? '#991B1B' : '#92400E',
                  }}
                >
                  {rec.priority}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════
// OPERATOR VIEW (HMI) TAB
// ═══════════════════════════════════════════════════

const generateTrendData = () => {
  const data = [];
  const now = Date.now();
  for (let i = 47; i >= 0; i--) {
    const t = new Date(now - i * 5 * 60000);
    const baseActual = 65 + Math.random() * 8;
    data.push({
      time: `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}`,
      actual: parseFloat(baseActual.toFixed(1)),
      predicted: parseFloat((baseActual + (Math.random() - 0.5) * 3).toFixed(1)),
      target: 67,
    });
  }
  return data;
};

const InstrumentCard = ({ label, tag, value, unit, setpoint, deviation, type }) => {
  const isAlarm = Math.abs(deviation) > 5;
  const isWarn = Math.abs(deviation) > 2;
  const barColor = isAlarm ? '#EF4444' : isWarn ? '#F59E0B' : '#10B981';
  const barPercent = Math.min(100, Math.max(0, ((value - (setpoint - 10)) / 20) * 100));

  return (
    <div
      className="rounded-lg p-3 min-w-[160px]"
      style={{
        backgroundColor: '#2A2A2E',
        border: `1px solid ${isAlarm ? '#EF4444' : '#3A3A3E'}`,
      }}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-400 font-mono">{tag}</span>
        <TypeBadge type={type} />
      </div>
      <p className="text-xs text-gray-300 mb-2">{label}</p>
      <div className="flex items-baseline gap-1 mb-2">
        <span className="text-2xl font-bold text-white">{value}</span>
        <span className="text-xs text-gray-400">{unit}</span>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs text-gray-500">SP: {setpoint}</span>
        <span
          className="text-xs font-semibold"
          style={{ color: barColor }}
        >
          {deviation > 0 ? '+' : ''}{deviation} {unit}
        </span>
      </div>
      {/* 10-segment bar gauge */}
      <div className="flex gap-0.5">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className="h-2 flex-1 rounded-sm"
            style={{
              backgroundColor: i < Math.round(barPercent / 10) ? barColor : '#3A3A3E',
            }}
          />
        ))}
      </div>
    </div>
  );
};

const OperatorViewTab = ({ model, areaId }) => {
  const [dcsState, setDcsState] = useState('idle'); // idle | countdown | confirmed
  const [countdown, setCountdown] = useState(10);
  const trendData = useMemo(() => generateTrendData(), []);

  const startDcsAccept = () => {
    setDcsState('countdown');
    let count = 10;
    const timer = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(timer);
        setDcsState('confirmed');
        setTimeout(() => setDcsState('idle'), 3000);
      }
    }, 1000);
  };

  // Generate instrument cards from model inputs/MVs
  const instrumentCards = (model.inputs || []).slice(0, 6).map((input, idx) => ({
    label: input.name,
    tag: input.tag,
    value: parseFloat((Math.random() * 100 + 50).toFixed(1)),
    unit: input.unit || '',
    setpoint: parseFloat((Math.random() * 100 + 50).toFixed(1)),
    deviation: parseFloat(((Math.random() - 0.5) * 8).toFixed(1)),
    type: input.type,
  }));

  // Get primary output name for trend chart
  const primaryOutput = model.outputs?.[0]?.name || model.childKpi || 'Output';
  const primaryUnit = model.outputs?.[0]?.unit || '%';

  return (
    <div className="space-y-4" style={{ backgroundColor: '#1C1C1E', borderRadius: 12, padding: 24 }}>
      {/* Dark theme header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">{model.name} — Operator HMI</h3>
          <p className="text-xs text-gray-400 mt-1">
            {areaId} | Model: {model.id} | {model.algorithm}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-green-400 font-semibold">LIVE</span>
        </div>
      </div>

      {/* SVG Equipment Graphic Placeholder */}
      <div
        className="rounded-lg p-6 flex items-center justify-center"
        style={{ backgroundColor: '#2A2A2E', border: '1px solid #3A3A3E', minHeight: 200 }}
      >
        <EquipmentGraphic equipmentType={areaId} modelId={model.id} />
      </div>

      {/* Instrument Card Strip */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {instrumentCards.map((card, idx) => (
          <InstrumentCard key={idx} {...card} />
        ))}
      </div>

      {/* 4-Hour Trend Chart */}
      <div className="rounded-lg p-4" style={{ backgroundColor: '#2A2A2E', border: '1px solid #3A3A3E' }}>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-white">4-Hour Trend — {primaryOutput}</h4>
          <span className="text-xs text-gray-400">5-min intervals | 48 points</span>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3A3A3E" />
            <XAxis dataKey="time" tick={{ fill: '#9CA3AF', fontSize: 10 }} interval={5} />
            <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ backgroundColor: '#2A2A2E', border: '1px solid #3A3A3E', color: '#fff' }}
            />
            <Legend wrapperStyle={{ color: '#9CA3AF', fontSize: 11 }} />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#10B981"
              fill="#10B98120"
              strokeWidth={2}
              name="Actual"
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#8B5CF6"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="AI Forecast"
            />
            <ReferenceLine y={67} stroke="#F59E0B" strokeDasharray="3 3" label={{ value: 'Target', fill: '#F59E0B', fontSize: 11 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* AI Recommendation Panel + DCS Push */}
      <div className="rounded-lg p-4" style={{ backgroundColor: '#2A2A2E', border: '1px solid #3A3A3E' }}>
        <h4 className="text-sm font-semibold text-white mb-3">AI Recommendations — DCS Push</h4>

        {/* MV Recommendations */}
        {model.manipulatedVariables && model.manipulatedVariables.length > 0 && (
          <div className="space-y-2 mb-4">
            {model.manipulatedVariables.map((mv, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg" style={{ backgroundColor: '#1C1C1E' }}>
                <div>
                  <p className="text-sm text-white font-medium">{mv.name}</p>
                  <p className="text-xs text-gray-400">
                    Current: {mv.current} → Recommended: <span className="text-green-400 font-semibold">{mv.recommended}</span>
                    <span className="text-yellow-400 ml-2">({mv.delta})</span>
                  </p>
                </div>
                <p className="text-xs text-gray-500 max-w-[200px] text-right">{mv.impact}</p>
              </div>
            ))}
          </div>
        )}

        {/* DCS Accept & Apply Button */}
        <div className="flex items-center gap-4">
          {dcsState === 'idle' && (
            <button
              onClick={startDcsAccept}
              className="px-6 py-3 rounded-lg font-semibold text-sm text-white transition-all"
              style={{ backgroundColor: PURPLE.deep }}
              onMouseEnter={(e) => e.target.style.backgroundColor = PURPLE.rich}
              onMouseLeave={(e) => e.target.style.backgroundColor = PURPLE.deep}
            >
              Accept & Apply to DCS
            </button>
          )}
          {dcsState === 'countdown' && (
            <div className="flex items-center gap-3">
              <div
                className="px-6 py-3 rounded-lg font-semibold text-sm text-white animate-pulse"
                style={{ backgroundColor: '#D97706' }}
              >
                Sending to DCS... {countdown}s
              </div>
              <button
                onClick={() => { setDcsState('idle'); setCountdown(10); }}
                className="px-4 py-3 rounded-lg text-sm text-red-400 border border-red-500"
              >
                Cancel
              </button>
            </div>
          )}
          {dcsState === 'confirmed' && (
            <div className="flex items-center gap-2 px-6 py-3 rounded-lg bg-green-900 text-green-400 font-semibold text-sm">
              <CheckCircle2 size={18} />
              MV changes applied to DCS
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════
// EQUIPMENT SVG GRAPHICS
// ═══════════════════════════════════════════════════

const EquipmentGraphic = ({ equipmentType, modelId }) => {
  const eq = (equipmentType || '').toUpperCase();

  if (eq === 'BF') return <BFGraphic />;
  if (eq === 'CO') return <COGraphic />;
  if (eq === 'SP') return <SPGraphic />;
  if (eq === 'PP') return <PPGraphic />;
  if (eq === 'BOF') return <BOFGraphic />;

  return (
    <div className="text-center text-gray-500">
      <Box size={48} className="mx-auto mb-2 text-gray-600" />
      <p className="text-sm">{equipmentType} Equipment Schematic</p>
    </div>
  );
};

const BFGraphic = () => (
  <svg viewBox="0 0 400 300" className="w-full max-w-md" style={{ maxHeight: 280 }}>
    {/* BF Cross-section */}
    <defs>
      <linearGradient id="bf-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F97316" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#DC2626" stopOpacity="0.6" />
      </linearGradient>
    </defs>
    {/* Furnace body */}
    <path d="M140,30 L130,60 L120,100 L110,160 L115,200 L125,240 L275,240 L285,200 L290,160 L280,100 L270,60 L260,30 Z"
      fill="url(#bf-grad)" stroke="#F97316" strokeWidth="2" />
    {/* Internal zones */}
    <line x1="120" y1="80" x2="280" y2="80" stroke="#FCD34D" strokeWidth="1" strokeDasharray="4" />
    <text x="305" y="75" fill="#FCD34D" fontSize="9" fontFamily="monospace">Throat</text>
    <line x1="115" y1="130" x2="285" y2="130" stroke="#FCD34D" strokeWidth="1" strokeDasharray="4" />
    <text x="305" y="125" fill="#FCD34D" fontSize="9" fontFamily="monospace">Shaft</text>
    <line x1="112" y1="180" x2="288" y2="180" stroke="#FCD34D" strokeWidth="1" strokeDasharray="4" />
    <text x="305" y="175" fill="#FCD34D" fontSize="9" fontFamily="monospace">Bosh</text>
    <line x1="120" y1="215" x2="280" y2="215" stroke="#FCD34D" strokeWidth="1" strokeDasharray="4" />
    <text x="305" y="210" fill="#FCD34D" fontSize="9" fontFamily="monospace">Hearth</text>
    {/* Tuyeres */}
    <circle cx="115" cy="200" r="4" fill="#EF4444" />
    <circle cx="285" cy="200" r="4" fill="#EF4444" />
    <text x="70" y="204" fill="#EF4444" fontSize="8" fontFamily="monospace">Tuyere</text>
    {/* Hot blast arrow */}
    <path d="M60,195 L105,200" stroke="#F59E0B" strokeWidth="2" markerEnd="url(#arrow)" />
    <text x="30" y="190" fill="#F59E0B" fontSize="8" fontFamily="monospace">Hot Blast</text>
    {/* Taphole */}
    <rect x="125" y="238" width="30" height="6" rx="2" fill="#EF4444" />
    <text x="160" y="247" fill="#EF4444" fontSize="8" fontFamily="monospace">Taphole</text>
    {/* Top gas */}
    <path d="M200,25 L200,10" stroke="#9CA3AF" strokeWidth="2" />
    <text x="165" y="8" fill="#9CA3AF" fontSize="8" fontFamily="monospace">Top Gas ↑</text>
    {/* Burden */}
    <text x="170" y="55" fill="#FCD34D" fontSize="9" fontWeight="bold" fontFamily="monospace">Burden</text>
    <text x="155" y="155" fill="#FB923C" fontSize="9" fontWeight="bold" fontFamily="monospace">Reduction</text>
    <text x="168" y="225" fill="#EF4444" fontSize="9" fontWeight="bold" fontFamily="monospace">HM Pool</text>
    {/* Arrow marker */}
    <defs>
      <marker id="arrow" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
        <path d="M0,0 L6,2 L0,4 Z" fill="#F59E0B" />
      </marker>
    </defs>
  </svg>
);

const COGraphic = () => (
  <svg viewBox="0 0 400 250" className="w-full max-w-md" style={{ maxHeight: 240 }}>
    {/* Coke Oven Battery */}
    {/* Oven chambers */}
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${60 + i * 60}, 40)`}>
        <rect width="50" height="140" rx="3" fill="#3A3A3E" stroke="#F97316" strokeWidth="1.5" />
        <rect x="5" y="10" width="40" height="120" rx="2" fill="#DC262640" />
        {/* Heating flues (left/right walls) */}
        <rect x="1" y="15" width="3" height="30" fill="#EF4444" opacity="0.8" />
        <rect x="1" y="55" width="3" height="30" fill="#F97316" opacity="0.7" />
        <rect x="1" y="95" width="3" height="30" fill="#F59E0B" opacity="0.6" />
        <rect x="46" y="15" width="3" height="30" fill="#EF4444" opacity="0.8" />
        <rect x="46" y="55" width="3" height="30" fill="#F97316" opacity="0.7" />
        <rect x="46" y="95" width="3" height="30" fill="#F59E0B" opacity="0.6" />
        {/* Oven number */}
        <text x="25" y="75" textAnchor="middle" fill="#FCD34D" fontSize="10" fontWeight="bold" fontFamily="monospace">
          {i + 1}
        </text>
      </g>
    ))}
    {/* Zone labels */}
    <text x="25" y="70" fill="#EF4444" fontSize="8" fontFamily="monospace">Z1</text>
    <text x="25" y="110" fill="#F97316" fontSize="8" fontFamily="monospace">Z2</text>
    <text x="25" y="150" fill="#F59E0B" fontSize="8" fontFamily="monospace">Z3</text>
    {/* Gas offtake */}
    <path d="M85,35 L85,20 L310,20 L310,35" stroke="#9CA3AF" strokeWidth="1.5" fill="none" />
    <text x="170" y="15" fill="#9CA3AF" fontSize="8" fontFamily="monospace">Gas Offtake (COG)</text>
    {/* Push side / Coke side labels */}
    <text x="60" y="200" fill="#10B981" fontSize="9" fontFamily="monospace">Push Side</text>
    <text x="260" y="200" fill="#F97316" fontSize="9" fontFamily="monospace">Coke Side</text>
    {/* Heating zones label */}
    <rect x="60" y="210" width="250" height="25" rx="4" fill="#2A2A2E" stroke="#3A3A3E" strokeWidth="1" />
    <text x="110" y="227" fill="#FCD34D" fontSize="9" fontFamily="monospace">4-Zone Heating | 44 Ovens</text>
  </svg>
);

const SPGraphic = () => (
  <svg viewBox="0 0 400 200" className="w-full max-w-md" style={{ maxHeight: 200 }}>
    {/* Sinter strand */}
    <rect x="40" y="60" width="320" height="40" rx="4" fill="#3A3A3E" stroke="#F97316" strokeWidth="1.5" />
    {/* Sinter bed */}
    <rect x="45" y="65" width="310" height="30" rx="2" fill="#92400E" opacity="0.6" />
    {/* Ignition hood */}
    <rect x="50" y="40" width="40" height="25" rx="3" fill="#EF4444" opacity="0.7" />
    <text x="55" y="55" fill="#FCD34D" fontSize="7" fontFamily="monospace">IGN</text>
    {/* Wind boxes */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={100 + i * 40} y="105" width="30" height="20" rx="2" fill="#3A3A3E" stroke="#6B7280" strokeWidth="1" />
    ))}
    <text x="150" y="118" fill="#9CA3AF" fontSize="7" fontFamily="monospace">Wind Boxes</text>
    {/* Suction arrows */}
    <text x="170" y="140" fill="#60A5FA" fontSize="8" fontFamily="monospace">Suction ↓</text>
    {/* Discharge */}
    <path d="M360,75 L390,75 L390,90 L380,90" stroke="#F97316" strokeWidth="2" fill="none" />
    <text x="365" y="60" fill="#F97316" fontSize="8" fontFamily="monospace">Sinter</text>
    {/* Raw mix feed */}
    <path d="M30,50 L45,65" stroke="#10B981" strokeWidth="2" />
    <text x="5" y="45" fill="#10B981" fontSize="8" fontFamily="monospace">Raw Mix</text>
    {/* Labels */}
    <text x="140" y="30" fill="#FCD34D" fontSize="10" fontWeight="bold" fontFamily="monospace">Sinter Machine</text>
    <text x="40" y="170" fill="#9CA3AF" fontSize="8" fontFamily="monospace">Strand Speed: 3.2 m/min | Bed: 600mm | Basicity: 1.85</text>
  </svg>
);

const PPGraphic = () => (
  <svg viewBox="0 0 400 200" className="w-full max-w-md" style={{ maxHeight: 200 }}>
    {/* Induration furnace */}
    <rect x="30" y="50" width="340" height="80" rx="6" fill="#3A3A3E" stroke="#F97316" strokeWidth="1.5" />
    {/* 4 zones */}
    {['Drying', 'Preheating', 'Firing', 'Cooling'].map((zone, i) => (
      <g key={i}>
        <rect x={35 + i * 83} y="55" width="78" height="70" rx="3"
          fill={['#2563EB20', '#F5920020', '#EF444440', '#10B98120'][i]} />
        <text x={74 + i * 83} y="95" textAnchor="middle"
          fill={['#60A5FA', '#F59E0B', '#EF4444', '#10B981'][i]}
          fontSize="9" fontWeight="bold" fontFamily="monospace">{zone}</text>
        <text x={74 + i * 83} y="110" textAnchor="middle" fill="#9CA3AF" fontSize="7" fontFamily="monospace">
          {['200-400°C', '600-900°C', '1200-1350°C', '100-300°C'][i]}
        </text>
      </g>
    ))}
    {/* Grate/belt */}
    <line x1="30" y1="135" x2="370" y2="135" stroke="#6B7280" strokeWidth="2" />
    <text x="30" y="150" fill="#9CA3AF" fontSize="8" fontFamily="monospace">Travelling Grate →</text>
    {/* Green pellet feed */}
    <path d="M15,70 L30,80" stroke="#10B981" strokeWidth="2" />
    <text x="0" y="60" fill="#10B981" fontSize="7" fontFamily="monospace">Green</text>
    {/* Fired pellet output */}
    <path d="M370,80 L390,80" stroke="#F97316" strokeWidth="2" />
    <text x="375" y="70" fill="#F97316" fontSize="7" fontFamily="monospace">Pellets</text>
    <text x="130" y="40" fill="#FCD34D" fontSize="10" fontWeight="bold" fontFamily="monospace">Induration Furnace</text>
  </svg>
);

const BOFGraphic = () => (
  <svg viewBox="0 0 300 280" className="w-full max-w-xs" style={{ maxHeight: 260 }}>
    {/* BOF vessel */}
    <path d="M80,40 L70,180 L80,240 L220,240 L230,180 L220,40 Z"
      fill="#3A3A3E" stroke="#F97316" strokeWidth="2" />
    {/* Steel bath */}
    <ellipse cx="150" cy="220" rx="65" ry="15" fill="#DC262680" />
    <text x="125" y="225" fill="#FCD34D" fontSize="9" fontFamily="monospace">Bath</text>
    {/* Slag layer */}
    <ellipse cx="150" cy="190" rx="60" ry="10" fill="#F5920040" />
    <text x="125" y="195" fill="#F59E0B" fontSize="8" fontFamily="monospace">Slag</text>
    {/* Foam zone */}
    <ellipse cx="150" cy="140" rx="55" ry="30" fill="#EF444420" stroke="#EF4444" strokeWidth="1" strokeDasharray="3" />
    <text x="120" y="145" fill="#EF4444" fontSize="8" fontFamily="monospace">Foam Zone</text>
    {/* O2 lance */}
    <rect x="145" y="10" width="10" height="120" rx="2" fill="#6B7280" />
    <text x="160" y="25" fill="#60A5FA" fontSize="8" fontFamily="monospace">O₂ Lance</text>
    {/* O2 flow arrow */}
    <path d="M150,130 L140,150 M150,130 L160,150" stroke="#60A5FA" strokeWidth="1.5" />
    {/* Gas exit */}
    <path d="M100,35 L100,15" stroke="#9CA3AF" strokeWidth="1.5" />
    <text x="60" y="12" fill="#9CA3AF" fontSize="7" fontFamily="monospace">Off-gas ↑</text>
    {/* Labels */}
    <text x="240" y="100" fill="#EF4444" fontSize="8" fontFamily="monospace">Risk</text>
    <text x="240" y="112" fill="#EF4444" fontSize="8" fontFamily="monospace">Zone</text>
    <text x="90" y="270" fill="#FCD34D" fontSize="10" fontWeight="bold" fontFamily="monospace">BOF Vessel</text>
  </svg>
);

// ═══════════════════════════════════════════════════
// DATA MODEL TAB
// ═══════════════════════════════════════════════════

const DataModelTab = ({ model }) => (
  <div className="space-y-6">
    {/* Architecture */}
    {model.architecture && (
      <SectionCard title="Model Architecture">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-steel-50 rounded-lg p-4">
            <p className="text-xs text-steel-500 uppercase font-semibold mb-1">Type</p>
            <p className="text-sm font-medium text-steel-900">{model.architecture.type}</p>
          </div>
          <div className="bg-steel-50 rounded-lg p-4">
            <p className="text-xs text-steel-500 uppercase font-semibold mb-1">Framework</p>
            <p className="text-sm font-medium text-steel-900">{model.architecture.framework}</p>
          </div>
          <div className="bg-steel-50 rounded-lg p-4 md:col-span-2">
            <p className="text-xs text-steel-500 uppercase font-semibold mb-1">Architecture Layers</p>
            <p className="font-mono text-sm text-steel-900">{model.architecture.layers}</p>
          </div>
          <div className="bg-steel-50 rounded-lg p-4 md:col-span-2">
            <p className="text-xs text-steel-500 uppercase font-semibold mb-1">Training</p>
            <p className="text-sm text-steel-900">{model.architecture.training}</p>
          </div>
        </div>

        {/* Architecture Flow Diagram */}
        <div className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
          <h4 className="text-sm font-semibold text-steel-700 mb-4">Architecture Flow</h4>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {model.architecture.layers.split('→').map((layer, idx, arr) => (
              <React.Fragment key={idx}>
                <div className="px-3 py-2 rounded-lg bg-white border border-purple-200 text-xs font-mono text-steel-800 shadow-sm">
                  {layer.trim()}
                </div>
                {idx < arr.length - 1 && (
                  <ChevronRight size={16} className="text-purple-400 flex-shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </SectionCard>
    )}

    {/* Full Input Features Table */}
    <SectionCard title={`Input Features (${model.inputs.length} total)`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-steel-200">
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">#</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Parameter</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Tag</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">ISA Type</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Unit</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Range</th>
            </tr>
          </thead>
          <tbody>
            {model.inputs.map((input, idx) => (
              <tr key={idx} className="border-b border-steel-100 hover:bg-purple-50 transition-colors">
                <td className="py-2 px-3 text-steel-400 text-xs">{idx + 1}</td>
                <td className="py-2 px-3 font-medium text-steel-900">{input.name}</td>
                <td className="py-2 px-3 font-mono text-xs text-steel-600">{input.tag}</td>
                <td className="py-2 px-3"><TypeBadge type={input.type} /></td>
                <td className="py-2 px-3 text-steel-600">{input.unit || '—'}</td>
                <td className="py-2 px-3 text-steel-600">{input.range || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>

    {/* Output Parameters */}
    <SectionCard title={`Output Parameters (${model.outputs.length})`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-steel-200">
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Output</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Tag</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Unit</th>
              <th className="text-left py-2 px-3 text-steel-600 font-semibold">Thresholds</th>
            </tr>
          </thead>
          <tbody>
            {model.outputs.map((output, idx) => (
              <tr key={idx} className="border-b border-steel-100">
                <td className="py-2 px-3 font-medium text-steel-900">{output.name}</td>
                <td className="py-2 px-3 font-mono text-xs text-steel-600">{output.tag}</td>
                <td className="py-2 px-3 text-steel-600">{output.unit}</td>
                <td className="py-2 px-3 text-xs text-steel-500">
                  {output.threshold ? Object.entries(output.threshold).map(([k, v]) => `${k}: ${v}`).join(' | ') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>

    {/* Manipulated Variables */}
    {model.manipulatedVariables && model.manipulatedVariables.length > 0 && (
      <SectionCard title="Manipulated Variables (Operator Controls)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-steel-200">
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Variable</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Current</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Recommended</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Delta</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Impact</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Constraint</th>
              </tr>
            </thead>
            <tbody>
              {model.manipulatedVariables.map((mv, idx) => (
                <tr key={idx} className="border-b border-steel-100">
                  <td className="py-2 px-3 font-medium text-steel-900">{mv.name}</td>
                  <td className="py-2 px-3 text-steel-600">{mv.current}</td>
                  <td className="py-2 px-3 font-semibold text-green-700">{mv.recommended}</td>
                  <td className="py-2 px-3 text-amber-600 font-mono text-xs">{mv.delta}</td>
                  <td className="py-2 px-3 text-steel-600 text-xs">{mv.impact}</td>
                  <td className="py-2 px-3 text-steel-400 text-xs">{mv.constraint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    )}

    {/* Performance Metrics */}
    <SectionCard title="Performance Metrics">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-steel-50 rounded-lg p-4 text-center">
          <p className="text-xs text-steel-500 uppercase">Accuracy</p>
          <p className="text-xl font-bold text-steel-900 mt-1">
            {model.accuracyLabel || (model.accuracy ? formatPercent(model.accuracy, 1) : '—')}
          </p>
        </div>
        <div className="bg-steel-50 rounded-lg p-4 text-center">
          <p className="text-xs text-steel-500 uppercase">Confidence</p>
          <p className="text-xl font-bold text-steel-900 mt-1">
            {model.confidence ? formatPercent(model.confidence, 0) : '—'}
          </p>
        </div>
        <div className="bg-steel-50 rounded-lg p-4 text-center">
          <p className="text-xs text-steel-500 uppercase">Lead Time</p>
          <p className="text-xl font-bold text-steel-900 mt-1">{model.leadTime || '—'}</p>
        </div>
        <div className="bg-steel-50 rounded-lg p-4 text-center">
          <p className="text-xs text-steel-500 uppercase">Annual Value</p>
          <p className="text-xl font-bold text-green-700 mt-1">
            {model.annualValue ? `₹${model.annualValue} Cr` : '—'}
          </p>
        </div>
      </div>
    </SectionCard>

    {/* Scenario Analysis */}
    {model.scenarios && model.scenarios.length > 0 && (
      <SectionCard title="Scenario Analysis">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-steel-200">
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Scenario</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Parameters</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Result</th>
                <th className="text-left py-2 px-3 text-steel-600 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {model.scenarios.map((scenario, idx) => {
                const statusStyles = {
                  optimal: { bg: '#D1FAE5', text: '#065F46' },
                  good: { bg: '#DBEAFE', text: '#1E40AF' },
                  warning: { bg: '#FEF3C7', text: '#92400E' },
                  alarm: { bg: '#FEE2E2', text: '#991B1B' },
                  info: { bg: '#EDE9FE', text: '#5B21B6' },
                };
                const st = statusStyles[scenario.status] || statusStyles.info;
                return (
                  <tr key={idx} className="border-b border-steel-100">
                    <td className="py-2 px-3 font-medium text-steel-900">{scenario.name}</td>
                    <td className="py-2 px-3 text-xs text-steel-600">
                      {Object.entries(scenario.params || {}).map(([k, v]) => `${k}: ${v}`).join(', ')}
                    </td>
                    <td className="py-2 px-3 text-sm text-steel-800">{scenario.result}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: st.bg, color: st.text }}>
                        {scenario.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    )}

    {/* Physics Constraints */}
    {model.physicsEquations && model.physicsEquations.length > 0 && (
      <SectionCard title="Physics Constraints">
        <div className="space-y-3">
          {model.physicsEquations.map((eq, idx) => (
            <div key={idx} className="bg-steel-50 rounded-lg p-4 border-l-4 border-purple-400">
              <p className="font-mono text-sm text-steel-900">{eq.equation}</p>
              <p className="text-xs text-steel-500 mt-1">{eq.basis}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    )}
  </div>
);

// ═══════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════

const ModelDeepDive = () => {
  const { areaId, modelId } = useParams();
  const navigate = useNavigate();
  const [activeSubTab, setActiveSubTab] = useState('overview');

  const equipment = getEquipment(areaId);
  const model = getModel(modelId);
  const allModels = useMemo(() => {
    if (!areaId) return [];
    return getModelsByEquipment(areaId) || [];
  }, [areaId]);

  // Show model listing if no modelId is provided
  if (!modelId && equipment) {
    return <ModelListingPage areaId={areaId} equipment={equipment} models={allModels} />;
  }

  if (!equipment || !model) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-steel-50">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-steel-900 mb-2">Model Not Found</h2>
          <p className="text-steel-500 mb-6">{areaId} / {modelId}</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-white rounded-lg"
            style={{ backgroundColor: PURPLE.deep }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const statusColor = getEquipmentColor(areaId);

  return (
    <div className="min-h-screen bg-steel-50">
      {/* Header */}
      <div className="bg-white border-b border-steel-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                style={{ backgroundColor: statusColor }}
              >
                <Brain size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-steel-900">{model.name}</h1>
                <p className="text-xs text-steel-500">{model.id} | {model.algorithm} | {areaId}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-steel-500">Annual Value</p>
                <p className="text-lg font-bold text-green-700">
                  {model.annualValue ? `₹${model.annualValue} Cr` : '—'}
                </p>
              </div>
              <StatusBadge
                status={model.status === 'active' ? 'green' : 'amber'}
                label={model.status}
                size="md"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="bg-white border-b border-steel-200">
        <div className="max-w-7xl mx-auto px-6">
          <TabNavigation activeTab="digital-twin" />
        </div>
      </div>

      {/* Model Info Bar */}
      <div className="bg-white border-b border-steel-200">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center gap-6 text-sm">
            <span className="text-steel-600">
              <span className="font-semibold">Type:</span> {model.type.replace('-', ' ')}
            </span>
            <span className="text-steel-600">
              <span className="font-semibold">Accuracy:</span> {model.accuracyLabel || formatPercent(model.accuracy, 1)}
            </span>
            <span className="text-steel-600">
              <span className="font-semibold">Child KPI:</span> {model.childKpi}
            </span>
            <span className="text-steel-600">
              <span className="font-semibold">Mother KPI:</span> {model.motherKpi}
            </span>
            {model.leadTime && (
              <span className="text-purple-700 font-semibold">
                <Clock size={12} className="inline mr-1" />{model.leadTime}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <div className="flex gap-2 mb-6">
          <SubTabButton id="overview" label="Overview" icon={Layers} active={activeSubTab === 'overview'} onClick={setActiveSubTab} />
          <SubTabButton id="operator-view" label="Operator View (HMI)" icon={Gauge} active={activeSubTab === 'operator-view'} onClick={setActiveSubTab} />
          <SubTabButton id="data-model" label="Data Model" icon={GitBranch} active={activeSubTab === 'data-model'} onClick={setActiveSubTab} />
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-6 pb-8">
        {activeSubTab === 'overview' && <OverviewTab model={model} />}
        {activeSubTab === 'operator-view' && <OperatorViewTab model={model} areaId={areaId} />}
        {activeSubTab === 'data-model' && <DataModelTab model={model} />}
      </div>
    </div>
  );
};

export default ModelDeepDive;
