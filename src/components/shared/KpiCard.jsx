import React from 'react';
import { TAILWIND_STATUS_MAP, STATUS_COLORS } from '../../utils/colors.js';
import { formatNumber, formatDelta } from '../../utils/formatters.js';
import StatusBadge from './StatusBadge.jsx';

const KpiCard = ({
  title,
  value,
  unit,
  target,
  trend = [],
  status = 'neutral',
  size = 'md',
  onClick,
  isLowerBetter = false,
}) => {
  const borderColorMap = {
    green: 'border-l-emerald-500',
    amber: 'border-l-amber-500',
    red: 'border-l-red-500',
    neutral: 'border-l-slate-300',
  };

  const valueSizeMap = {
    sm: 'text-2xl',
    md: 'text-3xl',
    lg: 'text-4xl',
  };

  const padSizeMap = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  // Calculate delta vs target
  const delta = formatDelta(value, target, isLowerBetter);

  // Render mini sparkline from trend
  const renderSparkline = () => {
    if (!trend || trend.length === 0) return null;

    const min = Math.min(...trend);
    const max = Math.max(...trend);
    const range = max - min || 1;

    const points = trend.map((v, i) => {
      const y = 20 - ((v - min) / range) * 16;
      const x = (i / (trend.length - 1)) * 58;
      return `${x},${y}`;
    });

    return (
      <svg className="w-full h-5 mt-2" viewBox="0 0 60 20" preserveAspectRatio="none">
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke={STATUS_COLORS[status] || STATUS_COLORS.neutral}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.6"
        />
      </svg>
    );
  };

  return (
    <div
      onClick={onClick}
      className={`
        ${padSizeMap[size]}
        bg-white rounded-lg shadow-sm border-l-4 ${borderColorMap[status]}
        transition-all duration-200 hover:shadow-md cursor-pointer
      `}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-xs text-steel-500 font-medium uppercase tracking-wide flex-1">
          {title}
        </h3>
        <StatusBadge status={status} size="sm" />
      </div>

      <div className={`font-mono font-semibold ${valueSizeMap[size]} text-steel-900 mb-1`}>
        {formatNumber(value, 1)}
      </div>

      <div className="text-xs text-steel-400 mb-2">{unit}</div>

      {target && (
        <div className="flex items-center gap-1 text-xs mb-2">
          <span className="text-steel-500">vs target {formatNumber(target, 1)}</span>
          <span
            className="font-semibold"
            style={{ color: STATUS_COLORS[delta.color] }}
          >
            {delta.icon} {delta.text}
          </span>
        </div>
      )}

      {trend && trend.length > 0 && renderSparkline()}
    </div>
  );
};

export default KpiCard;
