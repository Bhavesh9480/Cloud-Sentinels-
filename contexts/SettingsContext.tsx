import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

// Define the shape of your settings
interface AppSettings {
  snapshotRowCount: number;
  riskScoreStyle: 'gauge' | 'full';
  showRiskLevel: boolean;
  threatTrendRange: '6m' | '1y';
  showTrendArea: boolean;
  categoryChartType: 'doughnut' | 'pie';
  enableChartAnimations: boolean;
}

// Define the shape of the context value
interface SettingsContextType {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
}

// Default settings
const defaultSettings: AppSettings = {
  snapshotRowCount: 5,
  riskScoreStyle: 'gauge',
  showRiskLevel: true,
  threatTrendRange: '1y',
  showTrendArea: true,
  categoryChartType: 'doughnut',
  enableChartAnimations: true,
};

// Create the context
const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  updateSetting: () => {},
});

// Create a provider component
export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const storedSettings = localStorage.getItem('appSettings');
      // Merge stored settings with defaults to prevent crashes on new settings
      const loadedSettings = storedSettings ? JSON.parse(storedSettings) : {};
      return { ...defaultSettings, ...loadedSettings };
    } catch (error) {
      console.error("Error reading settings from localStorage", error);
      return defaultSettings;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('appSettings', JSON.stringify(settings));
    } catch (error) {
      console.error("Error writing settings to localStorage", error);
    }
  }, [settings]);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings(prevSettings => ({
      ...prevSettings,
      [key]: value,
    }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting }}>
      {children}
    </SettingsContext.Provider>
  );
};

// Create a custom hook for easy access to the context
export const useSettings = () => useContext(SettingsContext);