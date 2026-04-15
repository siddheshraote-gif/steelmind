import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Monitor, AlertTriangle, Activity, Clock, TrendingUp, TrendingDown, Settings, BarChart3 } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { getEquipment } from '../../data/equipmentData';
import { PURPLE, STATUS_COLORS, getEquipmentColor, STATUS_BG } from '../../utils/colors';
import { formatNumber, formatDelta } from '../../utils/formatters';
import StatusBadge from '../shared/StatusBadge';
import TabNavigation from '../shared/TabNavigation';

const OperatorView = () => {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [expandedAlarm, setExpandedAlarm] = useState(null);

  const equipment = getEquipment(areaId);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!equipment) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: '#F4F3F7' }}>
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2" style={{ color: PURPLE.deep }}>Equipment Not Found</h2>
          <p className="mb-6" style={{ color: '#8E8EA0' }}>Area ID: {areaId}</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-white rounded-lg transition-colors"
            style={{ backgroundColor: PURPLE.deep }}
            onMouseEnter={(e) => e.target.style.backgroundColor = PURPLE.rich}
            onMouseLeave={(e) => e.target.style.backgroundColor = PURPLE.deep}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const statusColor = getEquipmentColor(areaId);

  // Get key process parameters for gauges
  const processParams = equipment.processParams || [];
  const keyParams = processParams.slice(0, 4);

  // Generate 4-hour trend data
  const trendData = Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    param1: equipment.processParams?.[0]?.value || 0 + (Math.random() - 0.5) * 10,
    param2: equipment.processParams?.[1]?.value || 0 + (Math.random() - 0.5) * 10,
  }));

  // Get manipulated variables
  const manipulatedVars = equipment.manipulatedVars || [];

  // Sample alarms
  const alarms = [
    { id: 1, severity: 'critical', message: 'High Temperature Alert', param: 'Ignition Temp', value: 1120, limit: 1100, time: new Date(currentTime.getTime() - 300000) },
    { id: 2, severity: 'warning', message: 'Low Suction Pressure', param: 'Suction', value: 1750, limit: 1800, time: new Date(currentTime.getTime() - 600000) },
  ];

  const activeAlarms = alarms.filter(a => a.severity === 'critical' || a.severity === 'warning');

  return (
    <div className="min-h-screen" style={{ backgroundColor: PURPLE.deep }}>
      {/* Purple Header Bar */}
      <div className="border-b" style={{ backgroundColor: PURPLE.deep, borderColor: PURPLE.rich }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                style={{ backgroundColor: statusColor }}
              >
                <Monitor size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{equipment.name} SCADA</h1>
                <p className="text-purple-100 text-xs">Real-Time Operator Control</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-white">
              <Clock size={16} />
              <span className="text-sm font-mono">{currentTime.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-6 py-4" style={{ backgroundColor: PURPLE.deep }}>
        <TabNavigation activeTab="operator" />
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 pb-12" style={{ backgroundColor: PURPLE.deep }}>
        {/* Critical Alarms Banner */}
        {activeAlarms.length > 0 && (
          <div className="mb-6 rounded-lg p-4" style={{ backgroundColor: '#E8636E' }}>
            <div className="flex items-center gap-3">
              <AlertTriangle size={24} className="text-white flex-shrink-0" />
              <div className="flex-1">
                <h2 className="font-semibold text-white">{activeAlarms.length} Active Alarm{activeAlarms.length !== 1 ? 's' : ''}</h2>
                <p className="text-sm text-red-100">{activeAlarms[0]?.message}</p>
              </div>
              <button
                onClick={() => setExpandedAlarm(expandedAlarm ? null : 1)}
                className="px-3 py-1 rounded text-sm font-medium transition-colors"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
              >
                {expandedAlarm ? 'Hide' : 'View'}
              </button>
            </div>

            {expandedAlarm && (
              <div className="mt-4 space-y-3">
                {activeAlarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className="rounded p-3"
                    style={{ backgroundColor: 'rgba(0,0,0,0.1)' }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-white">{alarm.message}</p>
                        <p className="text-sm text-red-100 mt-1">
                          {alarm.param}: {formatNumber(alarm.value, 2)} (Limit: {formatNumber(alarm.limit, 2)})
                        </p>
                      </div>
                      <button
                        className="px-3 py-1 rounded text-sm font-medium transition-colors"
                        style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#E8636E' }}
                        onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.target.style.opacity = '1'}
                      >
                        Acknowledge
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Live Process Gauges */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {keyParams.map((param, idx) => {
            const percentComplete = ((param.value - param.min) / (param.max - param.min)) * 100;
            const statusKey = param.status || 'neutral';

            return (
              <div key={idx} className="rounded-lg p-4 shadow-md" style={{ backgroundColor: '#FFFFFF' }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold" style={{ color: PURPLE.deep }}>{param.name}</h3>
                  <StatusBadge status={statusKey} size="sm" />
                </div>

                <div className="mb-3">
                  <p className="text-2xl font-bold" style={{ color: PURPLE.deep }}>
                    {formatNumber(param.value, 1)}
                  </p>
                  <p className="text-xs" style={{ color: '#8E8EA0' }}>
                    Target: {formatNumber(param.target, 1)} {param.unit}
                  </p>
                </div>

                {/* Progress Bar Gauge */}
                <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: '#E8D5F5' }}>
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.min(percentComplete, 100)}%`,
                      backgroundColor: statusKey === 'green' ? '#00B4A0' : statusKey === 'amber' ? '#D4A843' : '#E8636E',
                    }}
                  />
                </div>

                <div className="flex justify-between mt-2 text-xs" style={{ color: '#8E8EA0' }}>
                  <span>{formatNumber(param.min, 0)}</span>
                  <span>{formatNumber(param.max, 0)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 4-Hour Trend Chart */}
        <div className="rounded-lg p-6 shadow-md mb-6" style={{ backgroundColor: '#FFFFFF' }}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={20} style={{ color: PURPLE.vivid }} />
            <h2 className="text-lg font-semibold" style={{ color: PURPLE.deep }}>4-Hour Process Trend</h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D5F5" />
              <XAxis dataKey="time" stroke={PURPLE.rich} />
              <YAxis stroke={PURPLE.rich} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: `2px solid ${PURPLE.soft}`,
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                }}
                labelStyle={{ color: PURPLE.deep }}
              />
              {processParams[0]?.target && (
                <ReferenceLine
                  y={processParams[0].target}
                  stroke={PURPLE.medium}
                  strokeDasharray="5 5"
                  label={{ value: 'Target', position: 'insideBottomRight', offset: -5 }}
                />
              )}
              <Line
                type="monotone"
                dataKey="param1"
                stroke={PURPLE.deep}
                dot={false}
                strokeWidth={2.5}
                isAnimationActive={false}
                name="Primary Parameter"
              />
              <Line
                type="monotone"
                dataKey="param2"
                stroke="#00B4A0"
                dot={false}
                strokeWidth={2.5}
                isAnimationActive={false}
                name="Secondary Parameter"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Manipulated Variables Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="rounded-lg p-6 shadow-md" style={{ backgroundColor: '#FFFFFF' }}>
            <div className="flex items-center gap-2 mb-4">
              <Settings size={20} style={{ color: PURPLE.vivid }} />
              <h2 className="text-lg font-semibold" style={{ color: PURPLE.deep }}>Manipulated Variables</h2>
            </div>

            <div className="space-y-4">
              {manipulatedVars.slice(0, 3).map((mv, idx) => {
                const delta = formatDelta(mv.value, mv.target, mv.tags?.includes('isLowerBetter'));
                return (
                  <div key={idx} className="border-b pb-4" style={{ borderColor: '#E8D5F5' }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium" style={{ color: PURPLE.deep }}>{mv.name}</span>
                      <div className="flex items-center gap-2">
                        {delta.color === 'green' ? (
                          <TrendingUp size={16} style={{ color: '#00B4A0' }} />
                        ) : (
                          <TrendingDown size={16} style={{ color: '#E8636E' }} />
                        )}
                      </div>
                    </div>
                    <div className="flex items-baseline gap-4">
                      <div>
                        <p className="text-sm" style={{ color: '#8E8EA0' }}>Current</p>
                        <p className="text-xl font-bold" style={{ color: PURPLE.deep }}>
                          {formatNumber(mv.value, 1)} {mv.unit}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm" style={{ color: '#8E8EA0' }}>Recommended</p>
                        <p className="text-xl font-bold" style={{ color: '#00B4A0' }}>
                          {formatNumber(mv.target, 1)} {mv.unit}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm" style={{ color: '#8E8EA0' }}>Delta</p>
                        <p className="text-lg font-bold" style={{ color: delta.color === 'green' ? '#00B4A0' : '#E8636E' }}>
                          {delta.text}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Output Summary */}
          <div className="rounded-lg p-6 shadow-md" style={{ backgroundColor: '#FFFFFF' }}>
            <div className="flex items-center gap-2 mb-4">
              <Activity size={20} style={{ color: PURPLE.vivid }} />
              <h2 className="text-lg font-semibold" style={{ color: PURPLE.deep }}>Output Summary</h2>
            </div>

            <div className="space-y-4">
              {equipment.outputParams?.slice(0, 4).map((op, idx) => (
                <div key={idx} className="flex items-start justify-between pb-4" style={{ borderBottom: `1px solid #E8D5F5` }}>
                  <div className="flex-1">
                    <p className="text-sm font-medium" style={{ color: PURPLE.deep }}>{op.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-lg font-bold" style={{ color: PURPLE.deep }}>
                        {formatNumber(op.value, 1)} {op.unit}
                      </p>
                      <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: STATUS_BG[op.status], color: STATUS_COLORS[op.status] }}>
                        {op.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs" style={{ color: '#8E8EA0' }}>Target</p>
                    <p className="font-semibold" style={{ color: '#8E8EA0' }}>{formatNumber(op.target, 1)}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="w-full mt-6 py-2 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: PURPLE.vivid,
                color: 'white',
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = PURPLE.deep}
              onMouseLeave={(e) => e.target.style.backgroundColor = PURPLE.vivid}
            >
              View Full Report
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {equipment.kpis && Object.entries(equipment.kpis).slice(0, 3).map(([kpiName, kpiData]) => (
            <div key={kpiName} className="rounded-lg p-6 shadow-md" style={{ backgroundColor: '#FFFFFF' }}>
              <h3 className="text-sm font-semibold mb-3" style={{ color: '#8E8EA0', textTransform: 'uppercase' }}>
                {kpiName}
              </h3>
              <p className="text-3xl font-bold mb-2" style={{ color: PURPLE.deep }}>
                {formatNumber(kpiData.value, 1)}
              </p>
              <p className="text-xs mb-3" style={{ color: '#8E8EA0' }}>
                {kpiData.unit} | Target: {formatNumber(kpiData.target, 1)}
              </p>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E8D5F5' }}>
                <div
                  className="h-full"
                  style={{
                    width: `${Math.min((kpiData.value / kpiData.target) * 100, 100)}%`,
                    backgroundColor: (kpiData.value / kpiData.target) >= 0.95 ? '#00B4A0' : '#D4A843',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OperatorView;
