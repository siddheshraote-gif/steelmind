import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  Gauge,
  AlertCircle,
  CheckCircle,
  Zap,
  BarChart3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import TabNavigation from '../shared/TabNavigation';
import StatusBadge from '../shared/StatusBadge';
import { formatNumber } from '../../utils/formatters';
import { CHART_COLORS, getEquipmentColor, STATUS_COLORS, GRADIENTS } from '../../utils/colors';
import { getEquipment } from '../../data/equipmentData';
import { generateEquipmentTags, getTagDefinitions } from '../../data/timeSeriesGenerator';

// Theme constants
const COLORS = {
  deepPurple: '#7B2D8E',
  richPurple: '#5C1A6E',
  vividPurple: '#A020F0',
  softLavender: '#E8D5F5',
  charcoal: '#2D2D3D',
  slate: '#4A4A5A',
  coolGray: '#8E8EA0',
  cardBg: '#FFFFFF',
  bgLight: '#F9F6FB',
  cardShadow: '0 2px 8px rgba(45,45,61,0.08)',
  teal: '#00B4A0',
  gold: '#D4A843',
  coral: '#E8636E',
};

const EquipmentTower = () => {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const equipment = useMemo(() => getEquipment(areaId), [areaId]);

  if (!equipment) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: COLORS.bgLight }}>
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2" style={{ color: COLORS.charcoal }}>
            Equipment Not Found
          </h2>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-white rounded-lg transition-colors"
            style={{ backgroundColor: COLORS.deepPurple }}
            onMouseEnter={(e) => e.target.style.backgroundColor = COLORS.richPurple}
            onMouseLeave={(e) => e.target.style.backgroundColor = COLORS.deepPurple}
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  // Generate 24-hour chart data from tags
  const chartData = useMemo(() => {
    const tags = generateEquipmentTags(areaId);
    const tagDefs = getTagDefinitions(areaId);

    // Get first 2-3 process parameter tags for charting
    const processParamTags = equipment.processParams?.slice(0, 3).map(p => p.tag) || [];

    if (tags.size === 0 || processParamTags.length === 0) {
      return [];
    }

    // Get time series data from first process param tag
    const timeSeriesData = tags.get(processParamTags[0]);
    if (!timeSeriesData || !Array.isArray(timeSeriesData)) {
      return [];
    }

    // Prepare chart data with multiple series
    return timeSeriesData.map((point, idx) => {
      const chartPoint = {
        time: `${String(Math.floor(idx / 6)).padStart(2, '0')}:${String((idx % 6) * 10).padStart(2, '0')}`,
        timestamp: point.timestamp,
      };

      processParamTags.forEach((tag, tagIdx) => {
        const tagData = tags.get(tag);
        if (tagData && tagData[idx]) {
          const tagDef = tagDefs.find(t => t.tag === tag);
          const key = tag.split('_').slice(-2).join('_'); // Use short form as key
          chartPoint[key] = parseFloat(tagData[idx].value?.toFixed(1) || 0);
        }
      });

      return chartPoint;
    });
  }, [areaId, equipment]);

  // Extract KPI summary
  const kpiSummary = useMemo(() => {
    const prod = equipment.kpis?.production;
    const quality = equipment.kpis?.quality;
    const efficiency = equipment.kpis?.fuelRate || equipment.kpis?.conversionCost;

    return {
      production: prod ? `${formatNumber(prod.value, 0)} ${prod.unit}` : '—',
      quality: quality ? `${formatNumber(quality.value, 1)} ${quality.unit}` : '—',
      efficiency: efficiency ? `${formatNumber(efficiency.value, 1)} ${efficiency.unit}` : '—',
    };
  }, [equipment]);

  // Get chart series colors
  const getSeriesColor = (index) => CHART_COLORS[index % CHART_COLORS.length];

  // Determine MV alert status
  const alertMvs = useMemo(() => {
    return (equipment.manipulatedVars || []).filter(mv => mv.status === 'red' || mv.status === 'amber');
  }, [equipment]);

  return (
    <div style={{ backgroundColor: COLORS.bgLight, minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        {/* Header with back button */}
        <div style={{ marginBottom: '24px' }}>
          <button
            onClick={() => navigate(`/area/${areaId}`)}
            className="flex items-center gap-2 mb-4 transition-colors"
            style={{ color: COLORS.deepPurple, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            onMouseEnter={(e) => e.target.style.color = COLORS.richPurple}
            onMouseLeave={(e) => e.target.style.color = COLORS.deepPurple}
          >
            <ArrowLeft size={20} />
            <span style={{ fontSize: '14px', fontWeight: '500' }}>Back to {equipment.name}</span>
          </button>

          {/* Sticky header */}
          <div
            style={{
              backgroundColor: COLORS.cardBg,
              padding: '20px',
              borderRadius: '12px',
              boxShadow: COLORS.cardShadow,
              marginBottom: '20px',
            }}
          >
            <h1 style={{ fontSize: '28px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 8px 0' }}>
              {equipment.name}
            </h1>
            <p style={{ color: COLORS.slate, margin: '0 0 16px 0', fontSize: '14px' }}>
              Control Tower — Real-time operational dashboard
            </p>

            {/* Tab Navigation */}
            <TabNavigation activeTab="tower" />

            {/* KPI Summary Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              <div style={{ padding: '12px', backgroundColor: COLORS.softLavender, borderRadius: '8px' }}>
                <p style={{ color: COLORS.slate, fontSize: '12px', margin: '0 0 6px 0' }}>Production</p>
                <p style={{ color: COLORS.deepPurple, fontSize: '18px', fontWeight: '600', margin: 0 }}>
                  {kpiSummary.production}
                </p>
              </div>
              <div style={{ padding: '12px', backgroundColor: COLORS.softLavender, borderRadius: '8px' }}>
                <p style={{ color: COLORS.slate, fontSize: '12px', margin: '0 0 6px 0' }}>Quality</p>
                <p style={{ color: COLORS.deepPurple, fontSize: '18px', fontWeight: '600', margin: 0 }}>
                  {kpiSummary.quality}
                </p>
              </div>
              <div style={{ padding: '12px', backgroundColor: COLORS.softLavender, borderRadius: '8px' }}>
                <p style={{ color: COLORS.slate, fontSize: '12px', margin: '0 0 6px 0' }}>Efficiency</p>
                <p style={{ color: COLORS.deepPurple, fontSize: '18px', fontWeight: '600', margin: 0 }}>
                  {kpiSummary.efficiency}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Panel Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {/* LEFT PANEL: Raw Materials (col-span-3) */}
          <div style={{ gridColumn: 'span 3' }}>
            <div
              style={{
                backgroundColor: COLORS.cardBg,
                padding: '20px',
                borderRadius: '12px',
                boxShadow: COLORS.cardShadow,
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 16px 0' }}>
                Raw Materials
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(equipment.rawMaterials || []).map((rm, idx) => (
                  <div key={idx} style={{ borderBottom: `1px solid ${COLORS.softLavender}`, paddingBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <p style={{ color: COLORS.charcoal, fontSize: '13px', fontWeight: '500', margin: 0 }}>
                        {rm.name}
                      </p>
                      <StatusBadge status={rm.status} size="sm" showPulse />
                    </div>
                    <p style={{ color: COLORS.slate, fontSize: '14px', fontWeight: '600', margin: '4px 0' }}>
                      {formatNumber(rm.value, 1)} {rm.unit}
                    </p>
                    <p style={{ color: COLORS.coolGray, fontSize: '12px', margin: 0 }}>
                      Target: {formatNumber(rm.target, 1)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CENTER PANEL: Process Parameters + Chart (col-span-6) */}
          <div style={{ gridColumn: 'span 6' }}>
            <div
              style={{
                backgroundColor: COLORS.cardBg,
                padding: '20px',
                borderRadius: '12px',
                boxShadow: COLORS.cardShadow,
              }}
            >
              {/* Process Parameters Grid */}
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 16px 0' }}>
                Process Parameters
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                {(equipment.processParams || []).map((pp, idx) => (
                  <div key={idx} style={{ padding: '12px', backgroundColor: COLORS.softLavender, borderRadius: '8px' }}>
                    <p style={{ color: COLORS.slate, fontSize: '11px', margin: '0 0 4px 0' }}>
                      {pp.name}
                    </p>
                    <p style={{ color: COLORS.deepPurple, fontSize: '16px', fontWeight: '600', margin: '0 0 4px 0' }}>
                      {formatNumber(pp.value, 1)}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <p style={{ color: COLORS.coolGray, fontSize: '11px', margin: 0 }}>
                        {pp.unit} | Tgt: {pp.target}
                      </p>
                      <StatusBadge status={pp.status} size="sm" />
                    </div>
                  </div>
                ))}
              </div>

              {/* 24h Trend Chart */}
              <h4 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.charcoal, margin: '0 0 12px 0' }}>
                24-Hour Trend
              </h4>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 10 }}>
                    <defs>
                      {(equipment.processParams || []).slice(0, 3).map((_, idx) => (
                        <linearGradient
                          key={`grad-${idx}`}
                          id={`colorGrad-${idx}`}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="5%" stopColor={getSeriesColor(idx)} stopOpacity={0.7} />
                          <stop offset="95%" stopColor={getSeriesColor(idx)} stopOpacity={0} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.softLavender} />
                    <XAxis
                      dataKey="time"
                      stroke={COLORS.coolGray}
                      style={{ fontSize: '11px' }}
                      tick={{ fill: COLORS.coolGray }}
                    />
                    <YAxis
                      stroke={COLORS.coolGray}
                      style={{ fontSize: '11px' }}
                      tick={{ fill: COLORS.coolGray }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.cardBg,
                        border: `1px solid ${COLORS.softLavender}`,
                        borderRadius: '6px',
                      }}
                      formatter={(value) => formatNumber(value, 1)}
                    />
                    {(equipment.processParams || []).slice(0, 3).map((pp, idx) => {
                      const key = pp.tag.split('_').slice(-2).join('_');
                      return (
                        <Area
                          key={idx}
                          type="monotone"
                          dataKey={key}
                          stroke={getSeriesColor(idx)}
                          fillOpacity={1}
                          fill={`url(#colorGrad-${idx})`}
                        />
                      );
                    })}
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div
                  style={{
                    height: '280px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: COLORS.coolGray,
                  }}
                >
                  No data available
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Output Parameters + Alarms (col-span-3) */}
          <div style={{ gridColumn: 'span 3' }}>
            <div
              style={{
                backgroundColor: COLORS.cardBg,
                padding: '20px',
                borderRadius: '12px',
                boxShadow: COLORS.cardShadow,
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 16px 0' }}>
                Output Parameters
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {(equipment.outputParams || []).map((op, idx) => (
                  <div key={idx} style={{ borderBottom: `1px solid ${COLORS.softLavender}`, paddingBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <p style={{ color: COLORS.charcoal, fontSize: '13px', fontWeight: '500', margin: 0 }}>
                        {op.name}
                      </p>
                      <StatusBadge status={op.status} size="sm" showPulse />
                    </div>
                    <p style={{ color: COLORS.slate, fontSize: '14px', fontWeight: '600', margin: '4px 0' }}>
                      {formatNumber(op.value, 1)} {op.unit}
                    </p>
                    <p style={{ color: COLORS.coolGray, fontSize: '12px', margin: 0 }}>
                      Target: {formatNumber(op.target, 1)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Active Alarms/Advisories */}
              <hr style={{ border: 'none', borderTop: `1px solid ${COLORS.softLavender}`, margin: '16px 0' }} />
              <h4 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.charcoal, margin: '16px 0 12px 0' }}>
                Active Advisories
              </h4>
              {alertMvs.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {alertMvs.map((mv, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '10px',
                        backgroundColor: mv.status === 'red' ? '#fdeaec' : '#fdf6e3',
                        borderLeft: `4px solid ${mv.status === 'red' ? COLORS.coral : COLORS.gold}`,
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}
                    >
                      <p style={{ color: COLORS.charcoal, fontWeight: '600', margin: '0 0 4px 0' }}>
                        {mv.name}
                      </p>
                      <p style={{ color: COLORS.slate, margin: 0, fontSize: '11px' }}>
                        {formatNumber(mv.value, 1)} {mv.unit}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    padding: '12px',
                    backgroundColor: '#e6f9f6',
                    borderLeft: `4px solid ${COLORS.teal}`,
                    borderRadius: '4px',
                    textAlign: 'center',
                  }}
                >
                  <p style={{ color: COLORS.teal, fontWeight: '600', fontSize: '12px', margin: 0 }}>
                    ✓ All Systems Normal
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM PANEL: Manipulated Variables (full width) */}
        <div
          style={{
            backgroundColor: COLORS.cardBg,
            padding: '20px',
            borderRadius: '12px',
            boxShadow: COLORS.cardShadow,
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 16px 0' }}>
            Manipulated Variables
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            {(equipment.manipulatedVars || []).map((mv, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px',
                  backgroundColor: COLORS.softLavender,
                  borderRadius: '8px',
                  borderLeft:
                    mv.status === 'red'
                      ? `6px solid ${COLORS.coral}`
                      : mv.status === 'amber'
                        ? `6px solid ${COLORS.gold}`
                        : `6px solid transparent`,
                  boxShadow:
                    mv.status === 'red'
                      ? `0 0 12px rgba(232, 99, 110, 0.3)`
                      : mv.status === 'amber'
                        ? `0 0 12px rgba(212, 168, 67, 0.2)`
                        : 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                  <h4 style={{ color: COLORS.charcoal, fontSize: '13px', fontWeight: '600', margin: 0 }}>
                    {mv.name}
                  </h4>
                  {mv.status === 'red' && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: '700',
                        backgroundColor: COLORS.coral,
                        color: 'white',
                        padding: '3px 6px',
                        borderRadius: '3px',
                      }}
                    >
                      OFF
                    </span>
                  )}
                  {mv.status === 'amber' && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: '700',
                        backgroundColor: COLORS.gold,
                        color: 'white',
                        padding: '3px 6px',
                        borderRadius: '3px',
                      }}
                    >
                      DEVIATION
                    </span>
                  )}
                </div>
                <p style={{ color: COLORS.deepPurple, fontSize: '18px', fontWeight: '700', margin: '8px 0' }}>
                  {formatNumber(mv.value, 1)} {mv.unit}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: COLORS.slate }}>
                  <span>Min: {formatNumber(mv.min, 1)}</span>
                  <span>Tgt: {formatNumber(mv.target, 1)}</span>
                  <span>Max: {formatNumber(mv.max, 1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentTower;
