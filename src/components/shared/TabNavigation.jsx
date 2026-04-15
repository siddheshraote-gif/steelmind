import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const TABS = [
  { id: 'overview', label: 'Overview', path: '' },
  { id: 'tower', label: 'Control Tower', path: '/tower' },
  { id: 'commentary', label: 'Commentary', path: '/commentary' },
  { id: 'cruise', label: 'Cruise Control', path: '/cruise' },
  { id: 'digital-twin', label: 'Digital Twin', path: '/digital-twin' },
];

const TabNavigation = ({ activeTab = 'overview' }) => {
  const navigate = useNavigate();
  const { areaId } = useParams();

  return (
    <div style={{
      display: 'flex',
      gap: '2px',
      marginBottom: '24px',
      backgroundColor: '#F4F3F7',
      borderRadius: '8px',
      padding: '4px',
      border: '1px solid #8E8EA0'
    }}>
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => navigate(`/area/${areaId}${tab.path}`)}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: isActive ? '600' : '500',
              backgroundColor: isActive ? '#7B2D8E' : 'transparent',
              color: isActive ? '#FFFFFF' : '#2D2D3D',
              transition: 'all 0.2s',
              flex: 1,
              textAlign: 'center',
            }}
            onMouseEnter={(e) => { if (!isActive) e.target.style.backgroundColor = '#E8D5F5'; }}
            onMouseLeave={(e) => { if (!isActive) e.target.style.backgroundColor = 'transparent'; }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default TabNavigation;
