import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { plantData, plantMeta } from '../data/plantData.js';
import { equipmentGroups } from '../data/equipmentData.js';

const PlantContext = createContext();

export const PlantProvider = ({ children }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [liveData, setLiveData] = useState(plantData);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fluctuate numeric values every 5 seconds to simulate live data
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData((prev) => {
        const updated = { ...prev };

        // Production: always increases (cumulative daily)
        if (updated.production) {
          const hourlyRate = updated.production.target / 24; // T/hr
          const increment = (hourlyRate / 720) * (0.8 + Math.random() * 0.4); // ~5sec worth, slight randomness
          updated.production = { ...updated.production, value: updated.production.value + increment };
        }

        // Conversion cost: FIXED for the day, no changes
        // OEE: FIXED for the day, no changes

        // Quality: very tiny fluctuation
        if (updated.quality) {
          const tiny = (Math.random() - 0.5) * 0.02;
          updated.quality = { ...updated.quality, value: Math.min(Math.max(updated.quality.value + tiny, 0), 100) };
        }

        // Energy: very tiny fluctuation
        if (updated.energy) {
          const tiny = (Math.random() - 0.5) * 0.01;
          updated.energy = { ...updated.energy, value: Math.max(updated.energy.value + tiny, 0) };
        }

        // Safety, availability: no change

        return updated;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Custom hook to get live data with slight fluctuations
  const useLiveData = useCallback(() => {
    return {
      plantData: liveData,
      plantMeta,
      equipmentGroups,
    };
  }, [liveData]);

  const value = {
    currentTime,
    selectedEquipment,
    setSelectedEquipment,
    plantData: liveData,
    plantMeta,
    equipmentGroups,
    useLiveData,
  };

  return <PlantContext.Provider value={value}>{children}</PlantContext.Provider>;
};

export const usePlantContext = () => {
  const context = useContext(PlantContext);
  if (!context) {
    throw new Error('usePlantContext must be used within PlantProvider');
  }
  return context;
};
