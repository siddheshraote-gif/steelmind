import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
} from 'lucide-react';
import { getEquipment } from '../../data/equipmentData.js';
import { generateCommentary, EQUIPMENT_DESCRIPTIONS } from '../../data/commentaryTemplates.js';
import TabNavigation from '../shared/TabNavigation.jsx';
import { getEquipmentColor } from '../../utils/colors.js';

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

const PriorityBadge = ({ priority }) => {
  const colors = {
    high: { bg: '#fdeaec', text: COLORS.coral, label: 'High Priority' },
    medium: { bg: '#fdf6e3', text: COLORS.gold, label: 'Medium Priority' },
    low: { bg: '#e6f9f6', text: COLORS.teal, label: 'Low Priority' },
  };

  const style = colors[priority] || colors.medium;

  return (
    <span
      style={{
        fontSize: '11px',
        fontWeight: '600',
        backgroundColor: style.bg,
        color: style.text,
        padding: '4px 8px',
        borderRadius: '4px',
      }}
    >
      {style.label}
    </span>
  );
};

const Commentary = () => {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const equipment = useMemo(() => getEquipment(areaId), [areaId]);
  const [expandedIssue, setExpandedIssue] = useState(null);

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

  // Generate AI commentary
  const commentary = useMemo(() => generateCommentary(equipment), [equipment]);

  // Color for health score circle based on status
  const healthColors = {
    green: { bg: '#e6f9f6', text: COLORS.teal, border: COLORS.teal },
    amber: { bg: '#fdf6e3', text: COLORS.gold, border: COLORS.gold },
    red: { bg: '#fdeaec', text: COLORS.coral, border: COLORS.coral },
  };

  const healthColor = healthColors[commentary.healthStatus] || healthColors.green;

  return (
    <div style={{ backgroundColor: COLORS.bgLight, minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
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

          {/* Title and subtitle */}
          <h1 style={{ fontSize: '32px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 8px 0' }}>
            {equipment.name}
          </h1>
          <p style={{ color: COLORS.slate, margin: '0 0 16px 0', fontSize: '15px' }}>
            AI Commentary — Root cause analysis and actionable recommendations
          </p>

          {/* Tab Navigation */}
          <TabNavigation activeTab="commentary" />
        </div>

        {/* Health Score Circle + Summary */}
        <div
          style={{
            backgroundColor: COLORS.cardBg,
            padding: '32px',
            borderRadius: '12px',
            boxShadow: COLORS.cardShadow,
            marginBottom: '24px',
            display: 'grid',
            gridTemplateColumns: '180px 1fr',
            gap: '32px',
            alignItems: 'start',
          }}
        >
          {/* Health Score Circle */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '160px',
                height: '160px',
                borderRadius: '50%',
                backgroundColor: healthColor.bg,
                border: `3px solid ${healthColor.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 20px ${healthColor.border}33`,
              }}
            >
              <div style={{ fontSize: '48px', fontWeight: '700', color: healthColor.text }}>
                {commentary.healthScore}
              </div>
              <div style={{ fontSize: '12px', color: healthColor.text, fontWeight: '600' }}>
                HEALTH SCORE
              </div>
            </div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: '600',
                color: healthColor.text,
                backgroundColor: healthColor.bg,
                padding: '6px 12px',
                borderRadius: '20px',
              }}
            >
              {commentary.healthStatus === 'green'
                ? 'Optimal'
                : commentary.healthStatus === 'amber'
                  ? 'At Risk'
                  : 'Critical'}
            </div>
          </div>

          {/* Summary Text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 12px 0' }}>
                Current Status
              </h3>
              <p style={{ color: COLORS.slate, lineHeight: '1.6', margin: 0, fontSize: '14px' }}>
                {commentary.summary}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.slate, margin: '0 0 8px 0' }}>
                Equipment Context
              </h4>
              <p style={{ color: COLORS.slate, lineHeight: '1.6', margin: 0, fontSize: '13px' }}>
                {EQUIPMENT_DESCRIPTIONS[areaId]}
              </p>
            </div>

            {commentary.totalIssues > 0 && (
              <div
                style={{
                  backgroundColor: COLORS.softLavender,
                  padding: '12px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertTriangle size={18} style={{ color: COLORS.deepPurple }} />
                <p style={{ color: COLORS.deepPurple, fontWeight: '600', fontSize: '13px', margin: 0 }}>
                  {commentary.totalIssues} active advisory{commentary.totalIssues > 1 ? 's' : ''}
                  {commentary.highPriorityCount > 0 && ` — ${commentary.highPriorityCount} HIGH PRIORITY`}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Active Issues Section */}
        {commentary.totalIssues > 0 ? (
          <div
            style={{
              backgroundColor: COLORS.cardBg,
              padding: '24px',
              borderRadius: '12px',
              boxShadow: COLORS.cardShadow,
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 20px 0' }}>
              Active Issues & Recommendations
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {commentary.activeIssues.map((issue, idx) => (
                <div
                  key={idx}
                  style={{
                    borderLeft:
                      issue.priority === 'high'
                        ? `4px solid ${COLORS.coral}`
                        : issue.priority === 'medium'
                          ? `4px solid ${COLORS.gold}`
                          : `4px solid ${COLORS.teal}`,
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  {/* Header - Click to expand */}
                  <button
                    onClick={() => setExpandedIssue(expandedIssue === idx ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '16px',
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = COLORS.softLavender)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: COLORS.charcoal, margin: '0 0 8px 0' }}>
                        {issue.name}
                      </h4>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <PriorityBadge priority={issue.priority} />
                        <p
                          style={{
                            color: COLORS.slate,
                            fontSize: '13px',
                            margin: 0,
                            flex: 1,
                            textAlign: 'left',
                          }}
                        >
                          {issue.rootCause.substring(0, 80)}...
                        </p>
                      </div>
                    </div>
                    {expandedIssue === idx ? (
                      <ChevronUp size={20} style={{ color: COLORS.deepPurple }} />
                    ) : (
                      <ChevronDown size={20} style={{ color: COLORS.deepPurple }} />
                    )}
                  </button>

                  {/* Expanded Details */}
                  {expandedIssue === idx && (
                    <div
                      style={{
                        borderTop: `1px solid ${COLORS.softLavender}`,
                        padding: '16px',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                          <h5 style={{ fontSize: '12px', fontWeight: '700', color: COLORS.slate, margin: '0 0 8px 0' }}>
                            ROOT CAUSE
                          </h5>
                          <p style={{ color: COLORS.slate, fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
                            {issue.rootCause}
                          </p>
                        </div>

                        <div>
                          <h5 style={{ fontSize: '12px', fontWeight: '700', color: COLORS.slate, margin: '0 0 8px 0' }}>
                            RECOMMENDATION
                          </h5>
                          <p style={{ color: COLORS.slate, fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
                            {issue.recommendation}
                          </p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div>
                            <h5 style={{ fontSize: '12px', fontWeight: '700', color: COLORS.slate, margin: '0 0 8px 0' }}>
                              IMPACT QUANTIFICATION
                            </h5>
                            <p style={{ color: COLORS.slate, fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
                              {issue.impact}
                            </p>
                          </div>

                          <div>
                            <h5 style={{ fontSize: '12px', fontWeight: '700', color: COLORS.slate, margin: '0 0 8px 0' }}>
                              PRIORITY
                            </h5>
                            <PriorityBadge priority={issue.priority} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* All Clear State */
          <div
            style={{
              backgroundColor: '#e6f9f6',
              padding: '40px',
              borderRadius: '12px',
              boxShadow: COLORS.cardShadow,
              textAlign: 'center',
              border: `2px solid ${COLORS.teal}`,
            }}
          >
            <CheckCircle size={48} style={{ color: COLORS.teal, margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: COLORS.teal, margin: '0 0 12px 0' }}>
              All Clear
            </h2>
            <p style={{ color: COLORS.slate, fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
              {equipment.name} is operating within normal parameters. All key metrics are tracking to target.
              No advisories at this time.
            </p>
          </div>
        )}

        {/* Footer Attribution */}
        <div
          style={{
            marginTop: '32px',
            padding: '16px',
            borderTop: `1px solid ${COLORS.softLavender}`,
            textAlign: 'center',
            color: COLORS.coolGray,
            fontSize: '12px',
          }}
        >
          <p style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <Brain size={14} />
            This commentary is AI-generated based on real-time process data and domain models.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Commentary;
