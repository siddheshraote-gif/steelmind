import React from 'react';
import { STATUS_COLORS } from '../../utils/colors.js';
import { formatNumber, formatDelta } from '../../utils/formatters.js';

const MetricHero = ({
  title,
  value,
  unit,
  target,
  delta,
  trend = [],
  icon: IconComponent,
  status = 'neutral',
  isLowerBetter = false,
}) => {
  const statusColor = STATUS_COLORS[status];

  // Render trend sparkline
  const renderTrendLine = () => {
    if (!trend || trend.length === 0) return null;

    const min = Math.min(...trend);
    const max = Math.max(...trend);
    const range = max - min || 1;

    const points = trend.map((v, i) => {
      const y = 60 - ((v - min) / range) * 50;
      const x = (i / (trend.length - 1)) * 200;
      return `${x},${y}`;
    });

    return (
      <svg className="w-52 h-14 mt-6" viewBox="0 0 200 60" preserveAspectRatio="none">
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke={statusColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.5"
        />
      </svg>
    );
  };

  // Calculate delta if not provided
  const deltaInfo = delta || formatDelta(value, target, isLowerBetter);

  return (
    <div className="bg-white rounded-xl shadow-md p-8 text-center max-w-md mx-auto">
      {IconComponent && (
        <div className="flex justify-center mb-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${statusColor}20` }}
          >
            <IconComponent size={32} color={statusColor} strokeWidth={1.5} />
          </div>
        </div>
      )}

      <h2 className="text-sm text-steel-500 font-medium uppercase tracking-wide mb-2">
        {title}
      </h2>

      <div className="font-mono font-bold text-5xl text-steel-900 mb-1">
        {formatNumber(value, 1)}
      </div>

      <div className="text-sm text-steel-400 mb-6">{unit}</div>

      {target && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-sm text-steel-600">Target: {formatNumber(target, 1)}</span>
          <span
            className="font-bold"
            style={{ color: statusColor }}
          >
            {deltaInfo.icon}
          </span>
          <span
            className="font-semibold text-sm"
            style={{ color: statusColor }}
          >
            {deltaInfo.text}
          </span>
        </div>
      )}

      {trend && trend.length > 0 && renderTrendLine()}
    </div>
  );
};

export default MetricHero;
