import React from 'react';
import { STATUS_COLORS } from '../../utils/colors.js';
import { formatNumber } from '../../utils/formatters.js';

const TargetBar = ({
  value,
  target,
  min,
  max,
  unit,
  label,
  isLowerBetter = false,
}) => {
  // Calculate percentages
  const range = max - min;
  const valuePercent = ((value - min) / range) * 100;
  const targetPercent = ((target - min) / range) * 100;

  // Determine status color
  let status = 'neutral';
  const tolerance = target * 0.05;
  if (isLowerBetter) {
    if (value <= target) status = 'green';
    else if (value <= target + tolerance) status = 'amber';
    else status = 'red';
  } else {
    if (value >= target) status = 'green';
    else if (value >= target - tolerance) status = 'amber';
    else status = 'red';
  }

  const statusColor = STATUS_COLORS[status];

  return (
    <div className="space-y-2">
      {label && <h4 className="text-sm font-medium text-steel-700">{label}</h4>}

      <div className="relative h-8 bg-steel-100 rounded-lg overflow-hidden">
        {/* Filled portion showing actual value */}
        <div
          className="absolute top-0 left-0 h-full transition-all duration-300 flex items-center justify-end pr-2"
          style={{
            width: `${Math.min(valuePercent, 100)}%`,
            backgroundColor: statusColor,
            opacity: 0.7,
          }}
        >
          {valuePercent > 10 && (
            <span className="text-xs font-semibold text-white">
              {formatNumber(value, 1)} {unit}
            </span>
          )}
        </div>

        {/* Target line */}
        {targetPercent >= 0 && targetPercent <= 100 && (
          <div
            className="absolute top-0 h-full w-0.5 bg-steel-600 z-10"
            style={{ left: `${targetPercent}%` }}
            title={`Target: ${formatNumber(target, 1)} ${unit}`}
          />
        )}

        {/* Border */}
        <div className="absolute inset-0 border border-steel-200 rounded-lg pointer-events-none" />
      </div>

      {/* Legend */}
      <div className="flex justify-between text-xs text-steel-500">
        <span>{formatNumber(min, 0)}</span>
        <span>{formatNumber(target, 0)} (target)</span>
        <span>{formatNumber(max, 0)}</span>
      </div>
    </div>
  );
};

export default TargetBar;
