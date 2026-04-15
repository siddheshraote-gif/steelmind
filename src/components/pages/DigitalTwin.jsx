import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Brain, Database, Wifi, WifiOff } from 'lucide-react';
import TabNavigation from '../shared/TabNavigation';
import StatusBadge from '../shared/StatusBadge';
import { formatNumber, formatPercent } from '../../utils/formatters';
import { getEquipmentColor } from '../../utils/colors';
import { getEquipment } from '../../data/equipmentData';
import { getModelsByEquipment } from '../../data/modelRegistry';
import { getTagCount, getTagDefinitions } from '../../data/timeSeriesGenerator';

const DigitalTwin = () => {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const equipment = getEquipment(areaId);

  if (!equipment) {
    return <div className="text-center py-12">Equipment not found</div>;
  }

  const equipmentColor = getEquipmentColor(areaId);
  const models = getModelsByEquipment(areaId);
  const tagCount = getTagCount(areaId);
  const tagDefinitions = getTagDefinitions(areaId);

  // Group models by type
  const modelsByType = {
    prediction: models.filter((m) => m.type === 'prediction'),
    optimization: models.filter((m) => m.type === 'optimization'),
    'digital-twin': models.filter((m) => m.type === 'digital-twin'),
    control: models.filter((m) => m.type === 'control'),
  };

  // Count online tags (simulated: 95% online, 5% offline)
  const offlineTagCount = Math.floor(tagCount * 0.05);
  const onlineTagCount = tagCount - offlineTagCount;
  const tagsStatus = offlineTagCount === 0 ? 'All tags online' : `${offlineTagCount} tags offline`;

  // Sample key tags to display (first 6)
  const keyTags = tagDefinitions.slice(0, 6);

  // Commentary text explaining how to use these models
  const getCommentary = () => {
    return {
      title: 'Digital Twin Platform — Predictive & Optimization Models',
      intro: `The ${equipment.name} is equipped with ${modelsByType.prediction.length} predictive models, ${modelsByType.optimization.length} optimization models, and ${modelsByType['digital-twin'].length} digital twin models. Together, they enable operators to:`,
      outcomes: [
        'Predict equipment degradation 7-14 days in advance, reducing unplanned downtime',
        'Optimize raw material blend ratios and operating parameters for maximum production and minimum cost',
        'Simulate process scenarios virtually before implementing in the furnace, reducing trial-and-error',
        'Control critical parameters (temperature, rate, composition) autonomously within safe limits',
      ],
      interpretation: `Each model card below shows accuracy, annual value creation, and lead time. Green badges indicate models actively predicting or optimizing. Click any card to review the model's physics equations, causal chain, and recent predictions. Use the Commentary tab for deeper insights; Cruise Control for autonomous recommendations.`,
    };
  };

  const commentary = getCommentary();

  // Render a model card
  const renderModelCard = (model) => {
    return (
      <div
        key={model.id}
        onClick={() => navigate(`/area/${areaId}/model/${model.id}`)}
        className="bg-white p-5 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md"
        style={{
          borderLeftColor: equipmentColor,
          boxShadow: '0 1px 3px rgba(45,45,61,0.08)',
        }}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-semibold text-sm mb-1" style={{ color: '#2D2D3D' }}>
              {model.name}
            </h4>
            <p className="text-xs" style={{ color: '#8E8EA0' }}>
              {model.algorithm}
            </p>
          </div>
          <StatusBadge
            status={model.status === 'active' ? 'green' : 'amber'}
            size="sm"
            showPulse={model.status === 'active'}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs mb-3">
          <div>
            <div style={{ color: '#8E8EA0' }} className="mb-1">
              Accuracy
            </div>
            <div className="font-semibold" style={{ color: '#5C1A6E' }}>
              {formatPercent(model.accuracy || 0.9, 1)}
            </div>
          </div>
          <div>
            <div style={{ color: '#8E8EA0' }} className="mb-1">
              Annual Value
            </div>
            <div className="font-semibold" style={{ color: '#5C1A6E' }}>
              ₹{(model.annualValue || 0).toFixed(1)} Cr
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <span className="text-xs font-medium" style={{ color: '#8E8EA0' }}>
            Lead time: {model.leadTime || '7-day ahead'}
          </span>
          <span className="text-xs font-medium" style={{ color: equipmentColor }}>
            View Details →
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: equipmentColor, boxShadow: `0 0 12px ${equipmentColor}40` }}
            />
            <h1 className="text-3xl font-bold" style={{ color: '#2D2D3D' }}>
              {equipment.name} — Digital Twin
            </h1>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="sticky top-0 z-20 bg-gray-100 -mx-6 px-6 pt-6 pb-2">
        <TabNavigation activeTab="digital-twin" />
      </div>

      {/* Top-Level Commentary Block */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border-l-4" style={{ borderLeftColor: equipmentColor }}>
        <h2 className="text-lg font-bold mb-3" style={{ color: '#2D2D3D' }}>
          {commentary.title}
        </h2>

        <p className="text-sm mb-4" style={{ color: '#4A4A5A', lineHeight: '1.6' }}>
          {commentary.intro}
        </p>

        <ul className="space-y-2 mb-4">
          {commentary.outcomes.map((outcome, idx) => (
            <li key={idx} className="flex gap-3 text-sm">
              <span style={{ color: equipmentColor }} className="flex-shrink-0 mt-1">
                ✓
              </span>
              <span style={{ color: '#4A4A5A' }}>{outcome}</span>
            </li>
          ))}
        </ul>

        <p className="text-sm italic" style={{ color: '#6B7280', lineHeight: '1.6' }}>
          {commentary.interpretation}
        </p>
      </div>

      {/* Models by Type */}
      {Object.entries(modelsByType).map(([type, typeModels]) => {
        if (typeModels.length === 0) return null;

        const typeLabel = {
          prediction: 'Predictive Models',
          optimization: 'Optimization Models',
          'digital-twin': 'Digital Twin Models',
          control: 'Control Models',
        }[type] || type;

        return (
          <div key={type}>
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-wide" style={{ color: '#5C1A6E' }}>
              {typeLabel} ({typeModels.length})
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-8">
              {typeModels.map((model) => renderModelCard(model))}
            </div>
          </div>
        );
      })}

      {/* Live Tags Section — Operator View */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Database size={18} style={{ color: '#5C1A6E' }} />
            <h3 className="font-semibold" style={{ color: '#2D2D3D' }}>
              Live Tags (Operator View)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {onlineTagCount > 0 && (
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-teal-50">
                <Wifi size={14} style={{ color: '#00B4A0' }} />
                <span className="text-xs font-medium" style={{ color: '#00B4A0' }}>
                  {onlineTagCount} online
                </span>
              </div>
            )}
            {offlineTagCount > 0 && (
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-50">
                <WifiOff size={14} style={{ color: '#E8636E' }} />
                <span className="text-xs font-medium" style={{ color: '#E8636E' }}>
                  {offlineTagCount} offline
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tag Count Summary */}
        <div className="mb-6 p-4 rounded-lg bg-gray-50 border border-gray-200">
          <div className="text-sm font-medium mb-2" style={{ color: '#4A4A5A' }}>
            Total Tags: {tagCount}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="h-2 rounded-full"
              style={{
                width: `${(onlineTagCount / tagCount) * 100}%`,
                backgroundColor: onlineTagCount === tagCount ? '#00B4A0' : '#D4A843',
              }}
            />
          </div>
          <div className="text-xs mt-2" style={{ color: '#8E8EA0' }}>
            Status: {tagsStatus}
          </div>
        </div>

        {/* Key Tag Values */}
        <div>
          <h4 className="text-sm font-semibold mb-3" style={{ color: '#2D2D3D' }}>
            Key Tag Values (Sample)
          </h4>
          <div className="grid grid-cols-2 gap-4">
            {keyTags.map((tagDef) => (
              <div key={tagDef.tag} className="p-3 rounded-lg border border-gray-200 bg-white">
                <div className="text-xs font-medium mb-1" style={{ color: '#8E8EA0' }}>
                  {tagDef.tag}
                </div>
                <div className="text-lg font-semibold mb-1" style={{ color: '#2D2D3D' }}>
                  {formatNumber(tagDef.baseline, 1)} {tagDef.unit}
                </div>
                <div className="text-xs" style={{ color: '#8E8EA0' }}>
                  Range: {formatNumber(tagDef.baseline - 10, 1)} – {formatNumber(tagDef.baseline + 10, 1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Footer */}
      <div className="text-center text-sm" style={{ color: '#8E8EA0', paddingBottom: '2rem' }}>
        <p>
          {models.length} active models serving {equipment.name} • {tagCount} live sensors • Real-time predictions available
        </p>
      </div>
    </div>
  );
};

export default DigitalTwin;
