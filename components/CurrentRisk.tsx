
import React from 'react';
import type { Summary } from '../types.ts';
import { IamRiskIcon, NetworkRiskIcon, StorageRiskIcon, EncryptionRiskIcon } from './icons/RiskIcons.tsx';

interface RiskItemProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: string;
}

const RiskItem: React.FC<RiskItemProps> = ({ icon, value, label, color }) => (
  <div className="flex flex-col items-center gap-2 text-center">
    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: color + '20' }}>
      {React.cloneElement(icon as React.ReactElement, { style: { color }, className: "w-7 h-7" })}
    </div>
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-sm text-text-secondary">{label}</p>
  </div>
);

const DotsMenu: React.FC = () => (
    <button className="text-text-secondary self-start pt-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
    </button>
);


const CurrentRisk: React.FC<{ summary: Summary }> = ({ summary }) => {
  const riskData = [
    { icon: <IamRiskIcon />, value: summary.critical, label: 'Critical', color: '#8A60FF' },
    { icon: <NetworkRiskIcon />, value: summary.high, label: 'High', color: '#ED8936' },
    { icon: <StorageRiskIcon />, value: summary.medium, label: 'Medium', color: '#4299E1' },
    { icon: <EncryptionRiskIcon />, value: summary.low, label: 'Low', color: '#38B2AC' },
  ];

  return (
    <div className="bg-card-bg p-6 rounded-lg h-full transition-all duration-300 hover:-translate-y-1">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-lg">Current Risk</h2>
        <select className="border border-gray-700/50 rounded-lg py-1 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary-accent" style={{backgroundColor: 'var(--card-bg)'}}>
          <option>Daily</option>
          <option>Weekly</option>
          <option>Monthly</option>
        </select>
      </div>
      <div className="flex justify-around items-center pt-4">
        {riskData.map((item, index) => (
            <React.Fragment key={item.label}>
                <RiskItem {...item} />
                {index < riskData.length - 1 && <DotsMenu />}
            </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default CurrentRisk;