import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ChevronRight, Factory, X, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlantContext } from '../../context/PlantContext.jsx';
import { EQUIPMENT_COLORS } from '../../utils/colors.js';
import Breadcrumb from './Breadcrumb.jsx';

const AppShell = () => {
  const { currentTime, equipmentGroups, plantMeta } = usePlantContext();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [statusMessages] = useState([
    '3 AI recommendations pending',
    'BF-1 coke rate advisory active',
    'CO blend optimizer updated 2m ago',
    'System healthy — all models online',
  ]);
  const [currentStatusIndex, setCurrentStatusIndex] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStatusIndex((prev) => (prev + 1) % statusMessages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [statusMessages.length]);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: '#F4F3F7' }}>
      {/* Top Bar — White with purple accents */}
      <div className="h-14 bg-white flex items-center justify-between px-6 z-30"
        style={{ borderBottom: '1px solid #8E8EA0', boxShadow: '0 2px 8px rgba(45,45,61,0.06)' }}>
        {/* Left: Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7B2D8E 0%, #A020F0 100%)' }}>
            <Factory size={20} className="text-white" strokeWidth={1.5} />
          </div>
          <div className="text-lg font-bold tracking-tight">
            <span style={{ color: '#5C1A6E' }}>Steel</span>
            <span style={{ color: '#A020F0' }}>Mind</span>
          </div>
        </div>

        {/* Center: Plant Name */}
        <div className="flex-1 text-center">
          <h1 className="text-sm font-medium" style={{ color: '#4A4A5A' }}>
            {plantMeta?.name || 'AISL — Arya Integrated Steel Limited'}
          </h1>
        </div>

        {/* Right: Clock and User */}
        <div className="flex items-center gap-6">
          <div className="font-mono text-xs tracking-wider" style={{ color: '#4A4A5A' }}>
            {formatTime(currentTime)}
          </div>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #7B2D8E 0%, #A020F0 100%)' }}>
            SR
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — Rich Purple */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-y-auto"
              style={{ backgroundColor: '#5C1A6E', boxShadow: '2px 0 12px rgba(92,26,110,0.15)' }}
            >
              <div className="p-4 space-y-1 text-sm">
                {/* Plant Overview */}
                <Link
                  to="/"
                  className="block px-3 py-2.5 rounded-lg transition-all font-medium"
                  style={location.pathname === '/'
                    ? { backgroundColor: 'rgba(160,32,240,0.25)', color: '#FFFFFF', borderLeft: '3px solid #A020F0', paddingLeft: '9px' }
                    : { color: 'rgba(255,255,255,0.8)' }}
                  onMouseEnter={(e) => { if (location.pathname !== '/') e.target.style.backgroundColor = 'rgba(255,255,255,0.08)'; }}
                  onMouseLeave={(e) => { if (location.pathname !== '/') e.target.style.backgroundColor = 'transparent'; }}
                >
                  Plant Overview
                </Link>

                {/* Value Chain */}
                <Link
                  to="/value-chain"
                  className="block px-3 py-2.5 rounded-lg transition-all font-medium"
                  style={location.pathname === '/value-chain'
                    ? { backgroundColor: 'rgba(160,32,240,0.25)', color: '#FFFFFF', borderLeft: '3px solid #A020F0', paddingLeft: '9px' }
                    : { color: 'rgba(255,255,255,0.8)' }}
                  onMouseEnter={(e) => { if (location.pathname !== '/value-chain') e.target.style.backgroundColor = 'rgba(255,255,255,0.08)'; }}
                  onMouseLeave={(e) => { if (location.pathname !== '/value-chain') e.target.style.backgroundColor = 'transparent'; }}
                >
                  Value Chain
                </Link>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', margin: '8px 0' }} />

                {/* Section Label */}
                <div className="px-3 py-1 text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  Equipment Areas
                </div>

                {/* Equipment Groups */}
                <div className="space-y-0.5">
                  {equipmentGroups.map((equipment) => {
                    const isActive = location.pathname.startsWith(`/area/${equipment.id}`);
                    return (
                      <Link
                        key={equipment.id}
                        to={`/area/${equipment.id}`}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all font-medium text-sm"
                        style={isActive
                          ? { backgroundColor: 'rgba(160,32,240,0.25)', color: '#FFFFFF', borderLeft: '3px solid #A020F0', paddingLeft: '9px' }
                          : { color: 'rgba(255,255,255,0.8)' }}
                        onMouseEnter={(e) => { if (!isActive) e.target.style.backgroundColor = 'rgba(255,255,255,0.08)'; }}
                        onMouseLeave={(e) => { if (!isActive) e.target.style.backgroundColor = 'transparent'; }}
                      >
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: EQUIPMENT_COLORS[equipment.id], boxShadow: `0 0 6px ${EQUIPMENT_COLORS[equipment.id]}60` }}
                        />
                        <span className="flex-1 truncate">{equipment.name}</span>
                        <ChevronRight size={14} className="flex-shrink-0" style={{ color: 'rgba(255,255,255,0.4)' }} />
                      </Link>
                    );
                  })}
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', margin: '8px 0' }} />

                {/* Value Creation */}
                <Link
                  to="/value-creation"
                  className="block px-3 py-2.5 rounded-lg transition-all font-semibold"
                  style={location.pathname === '/value-creation'
                    ? { backgroundColor: 'rgba(160,32,240,0.25)', color: '#FFFFFF', borderLeft: '3px solid #A020F0', paddingLeft: '9px' }
                    : { color: 'rgba(255,255,255,0.9)' }}
                  onMouseEnter={(e) => { if (location.pathname !== '/value-creation') e.target.style.backgroundColor = 'rgba(255,255,255,0.08)'; }}
                  onMouseLeave={(e) => { if (location.pathname !== '/value-creation') e.target.style.backgroundColor = 'transparent'; }}
                >
                  Value Creation
                </Link>

                {/* Footer branding */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', margin: '16px 0 8px' }} />
                <div className="px-3 py-2 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  SteelMind v1.0<br />
                  AI-Enabled Performance
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Sub-header with toggle */}
          <div className="h-12 bg-white flex items-center px-6"
            style={{ borderBottom: '1px solid rgba(142,142,160,0.3)', boxShadow: '0 1px 4px rgba(45,45,61,0.04)' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-md transition-colors"
              style={{ color: '#4A4A5A' }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#E8D5F5'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="ml-4">
              <Breadcrumb />
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#F4F3F7' }}>
            <div className="p-6 max-w-7xl mx-auto">
              <Outlet />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Bar — Rich Purple */}
      <div className="h-8 text-white flex items-center px-6 gap-3"
        style={{ backgroundColor: '#5C1A6E', borderTop: '1px solid #7B2D8E' }}>
        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#00B4A0' }} />
        <div className="text-xs font-medium overflow-hidden whitespace-nowrap">
          <motion.div
            key={currentStatusIndex}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
          >
            {statusMessages[currentStatusIndex]}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AppShell;
