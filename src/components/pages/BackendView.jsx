import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Database, Zap, Server, Activity, CheckCircle } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { getEquipment } from '../../data/equipmentData';
import { getModel } from '../../data/modelRegistry';
import { generateEquipmentTags } from '../../data/timeSeriesGenerator';
import { PURPLE, getEquipmentColor } from '../../utils/colors';
import { formatNumber, formatTimestamp } from '../../utils/formatters';
import DataTable from '../shared/DataTable';
import StatusBadge from '../shared/StatusBadge';
import TabNavigation from '../shared/TabNavigation';

const BackendView = () => {
  const { areaId, modelId } = useParams();
  const navigate = useNavigate();
  const [selectedTag, setSelectedTag] = useState(null);

  const equipment = getEquipment(areaId);
  const model = modelId ? getModel(modelId) : null;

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

  // Generate tags for the equipment
  const equipmentTags = generateEquipmentTags(areaId);
  const tagArray = Array.from(equipmentTags.entries()).map(([tagName, timeSeries]) => {
    const lastValue = timeSeries[timeSeries.length - 1];
    const lastUpdate = lastValue ? lastValue.timestamp : new Date().toISOString();
    const qualities = ['GOOD', 'BAD', 'SUSPECT'];
    const randomQuality = qualities[Math.floor(Math.random() * qualities.length)];
    const qualityStatus = randomQuality === 'GOOD' ? 'green' : randomQuality === 'BAD' ? 'red' : 'amber';

    return {
      name: tagName,
      description: tagName.replace(/_/g, ' ').toLowerCase(),
      value: lastValue?.value || 0,
      unit: 'varies',
      quality: randomQuality,
      qualityStatus,
      lastUpdate,
      source: Math.random() > 0.3 ? 'PLC' : Math.random() > 0.5 ? 'DCS' : 'Manual',
      timeSeries,
    };
  });

  // Get trend data for selected tag
  const trendData = useMemo(() => {
    if (!selectedTag) return [];
    const tag = tagArray.find(t => t.name === selectedTag);
    if (!tag) return [];
    // Get last 24 hours
    return tag.timeSeries.slice(-24).map((point, idx) => ({
      time: `${idx}h`,
      value: point.value,
    }));
  }, [selectedTag, tagArray]);

  // Calculate data quality distribution
  const goodTags = tagArray.filter(t => t.quality === 'GOOD').length;
  const badTags = tagArray.filter(t => t.quality === 'BAD').length;
  const suspectTags = tagArray.filter(t => t.quality === 'SUSPECT').length;

  const qualityData = [
    { name: 'Good', value: goodTags, fill: '#00B4A0' },
    { name: 'Suspect', value: suspectTags, fill: '#D4A843' },
    { name: 'Bad', value: badTags, fill: '#E8636E' },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F4F3F7' }}>
      {/* Header */}
      <div className="border-b sticky top-0 z-10" style={{ backgroundColor: '#FFFFFF', borderColor: '#8E8EA0' }}>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-semibold"
              style={{ backgroundColor: statusColor }}
            >
              <Database size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: PURPLE.deep }}>{equipment.name}</h1>
              <p style={{ color: '#8E8EA0' }} className="text-sm">{equipment.description || 'Backend/Historian Data View'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <TabNavigation activeTab="backend" />
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tag Explorer */}
          <div className="lg:col-span-2">
            <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid ${PURPLE.deep}` }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>Tag Explorer</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: `1px solid #8E8EA0` }}>
                      <th className="text-left py-3 px-4" style={{ color: PURPLE.rich, fontWeight: 600 }}>Tag Name</th>
                      <th className="text-left py-3 px-4" style={{ color: PURPLE.rich, fontWeight: 600 }}>Value</th>
                      <th className="text-left py-3 px-4" style={{ color: PURPLE.rich, fontWeight: 600 }}>Quality</th>
                      <th className="text-left py-3 px-4" style={{ color: PURPLE.rich, fontWeight: 600 }}>Source</th>
                      <th className="text-left py-3 px-4" style={{ color: PURPLE.rich, fontWeight: 600 }}>Last Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tagArray.slice(0, 15).map((tag) => (
                      <tr
                        key={tag.name}
                        onClick={() => setSelectedTag(tag.name)}
                        className="cursor-pointer transition-colors"
                        style={{
                          backgroundColor: selectedTag === tag.name ? '#E8D5F5' : '#FFFFFF',
                          borderBottom: `1px solid #E8D5F5`,
                        }}
                        onMouseEnter={(e) => {
                          if (selectedTag !== tag.name) e.currentTarget.style.backgroundColor = '#F4F3F7';
                        }}
                        onMouseLeave={(e) => {
                          if (selectedTag !== tag.name) e.currentTarget.style.backgroundColor = '#FFFFFF';
                        }}
                      >
                        <td className="py-3 px-4" style={{ color: PURPLE.deep, fontWeight: 500 }}>{tag.name}</td>
                        <td className="py-3 px-4" style={{ color: '#2D2D3D' }}>{formatNumber(tag.value, 2)} {tag.unit}</td>
                        <td className="py-3 px-4">
                          <StatusBadge status={tag.qualityStatus} size="sm" label={tag.quality} />
                        </td>
                        <td className="py-3 px-4" style={{ color: '#8E8EA0' }}>{tag.source}</td>
                        <td className="py-3 px-4" style={{ color: '#8E8EA0' }}>{formatTimestamp(tag.lastUpdate, 'short')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {tagArray.length > 15 && (
                <div className="mt-4 text-center">
                  <p style={{ color: '#8E8EA0' }} className="text-xs">
                    Showing 15 of {tagArray.length} tags. Total dataset available in historian.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Data Quality Summary */}
          <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid ${PURPLE.vivid}` }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>Data Quality Summary</h2>
            <div className="flex justify-center mb-4">
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie
                    data={qualityData}
                    cx={100}
                    cy={100}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {qualityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {qualityData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span style={{ color: '#2D2D3D', fontSize: '14px' }}>{item.name}</span>
                  </div>
                  <span style={{ color: PURPLE.deep, fontWeight: 600 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 24-Hour Trend Chart */}
        {selectedTag && trendData.length > 0 && (
          <div className="mt-6 rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid ${PURPLE.medium}` }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>
              24-Hour Trend: {selectedTag}
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#8E8EA0" />
                <XAxis dataKey="time" stroke="#8E8EA0" />
                <YAxis stroke="#8E8EA0" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${PURPLE.soft}`,
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={PURPLE.deep}
                  dot={false}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Model Health Section */}
        {model && (
          <div className="mt-6 rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', borderLeft: `4px solid #00B4A0` }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: PURPLE.deep }}>Model Health: {model.name}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Accuracy</p>
                <p className="text-xl font-bold mt-1" style={{ color: PURPLE.deep }}>{(model.accuracy * 100).toFixed(1)}%</p>
              </div>
              <div>
                <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Status</p>
                <div className="mt-2">
                  <StatusBadge status={model.status === 'active' ? 'green' : 'amber'} label={model.status} />
                </div>
              </div>
              <div>
                <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Confidence</p>
                <p className="text-xl font-bold mt-1" style={{ color: PURPLE.deep }}>{(model.confidence * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p style={{ color: '#8E8EA0', fontSize: '12px', textTransform: 'uppercase' }}>Lead Time</p>
                <p className="text-xl font-bold mt-1 text-sm" style={{ color: PURPLE.deep }}>{model.leadTime}</p>
              </div>
            </div>
          </div>
        )}

        {/* System Status Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Historian Status */}
          <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <div className="flex items-center gap-3 mb-4">
              <Zap size={20} style={{ color: PURPLE.vivid }} />
              <h3 className="font-semibold" style={{ color: PURPLE.deep }}>Historian</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Status</span>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00B4A0' }} />
                  <span style={{ color: '#00B4A0', fontSize: '13px', fontWeight: 500 }}>Online</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Uptime</span>
                <span style={{ color: PURPLE.deep, fontWeight: 500 }}>99.8%</span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Tags Stored</span>
                <span style={{ color: PURPLE.deep, fontWeight: 500 }}>{tagArray.length}</span>
              </div>
            </div>
          </div>

          {/* Model Server Status */}
          <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <div className="flex items-center gap-3 mb-4">
              <Server size={20} style={{ color: PURPLE.vivid }} />
              <h3 className="font-semibold" style={{ color: PURPLE.deep }}>Model Server</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Status</span>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00B4A0' }} />
                  <span style={{ color: '#00B4A0', fontSize: '13px', fontWeight: 500 }}>Running</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>CPU Usage</span>
                <span style={{ color: PURPLE.deep, fontWeight: 500 }}>32%</span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Memory</span>
                <span style={{ color: PURPLE.deep, fontWeight: 500 }}>4.2 GB</span>
              </div>
            </div>
          </div>

          {/* Data Pipeline Status */}
          <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF' }}>
            <div className="flex items-center gap-3 mb-4">
              <Activity size={20} style={{ color: PURPLE.vivid }} />
              <h3 className="font-semibold" style={{ color: PURPLE.deep }}>Data Pipeline</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Status</span>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00B4A0' }} />
                  <span style={{ color: '#00B4A0', fontSize: '13px', fontWeight: 500 }}>Active</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Throughput</span>
                <span style={{ color: PURPLE.deep, fontWeight: 500 }}>2.4k pts/s</span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ color: '#8E8EA0', fontSize: '13px' }}>Latency</span>
                <span style={{ color: PURPLE.deep, fontWeight: 500 }}>245ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackendView;
