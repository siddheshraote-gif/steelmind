import React from 'react';
import { STATUS_COLORS, TAILWIND_STATUS_MAP } from '../../utils/colors.js';

const StatusBadge = ({ status = 'neutral', size = 'md', label, showPulse = false }) => {
  const sizeMap = {
    sm: 6,
    md: 8,
    lg: 10,
  };

  const dotSize = sizeMap[size];
  const color = STATUS_COLORS[status] || STATUS_COLORS.neutral;

  // Determine if red status should pulse
  const shouldPulse = showPulse && status === 'red';

  return (
    <div className="flex items-center gap-2">
      <div
        className={`rounded-full ${shouldPulse ? 'animate-pulse' : ''}`}
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: color,
          boxShadow: shouldPulse ? `0 0 8px ${color}40` : 'none',
        }}
      />
      {label && <span className="text-xs text-steel-600">{label}</span>}
    </div>
  );
};

export default StatusBadge;
