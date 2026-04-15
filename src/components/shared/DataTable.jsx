import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

const DataTable = ({
  columns = [],
  data = [],
  onRowClick,
  compact = false,
}) => {
  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');

  // Sort data
  let sortedData = [...data];
  if (sortBy) {
    sortedData.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];

      // Handle numeric vs string comparison
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal || '').toLowerCase();
      const bStr = String(bVal || '').toLowerCase();
      return sortOrder === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
  }

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const formatValue = (value, format) => {
    if (format && typeof format === 'function') {
      return format(value);
    }
    return value;
  };

  return (
    <div className="overflow-x-auto border border-steel-200 rounded-lg">
      <table className="w-full text-sm">
        <thead className="bg-steel-50 border-b border-steel-200">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col.key)}
                className="px-4 py-3 text-left font-medium text-steel-700 cursor-pointer hover:bg-steel-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span>{col.label}</span>
                  {sortBy === col.key && (
                    <span>
                      {sortOrder === 'asc' ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, idx) => (
            <tr
              key={idx}
              onClick={() => onRowClick && onRowClick(row)}
              className={`
                border-b border-steel-100
                ${idx % 2 === 0 ? 'bg-white' : 'bg-steel-50'}
                ${onRowClick ? 'cursor-pointer hover:bg-steel-100' : ''}
                transition-colors
              `}
            >
              {columns.map((col) => (
                <td
                  key={`${idx}-${col.key}`}
                  className={`px-4 py-3 text-steel-700 ${compact ? 'text-xs' : ''}`}
                >
                  {formatValue(row[col.key], col.format)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div className="px-4 py-8 text-center text-steel-400 text-sm">
          No data available
        </div>
      )}
    </div>
  );
};

export default DataTable;
