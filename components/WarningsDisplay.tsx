import React from 'react';
import { AlertTriangleIcon } from './icons/StatusIcons.tsx';

interface Warning {
  cloud: string;
  api: string;
  severity: string;
  message: string;
}

interface WarningsDisplayProps {
  warnings: Warning[];
}

const WarningsDisplay: React.FC<WarningsDisplayProps> = ({ warnings }) => {
  if (!warnings || warnings.length === 0) {
    return null;
  }

  return (
    <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4 mt-6">
      <div className="flex items-center">
        <AlertTriangleIcon className="w-6 h-6 text-yellow-400 mr-3" />
        <h3 className="text-lg font-semibold text-yellow-300">Scan Warnings</h3>
      </div>
      <p className="text-yellow-400/80 mt-1 mb-3">The scan completed, but some data could not be retrieved. This may result in an incomplete security assessment. Please check the permissions for the provided credentials.</p>
      <ul className="list-disc list-inside space-y-1">
        {warnings.map((warning, index) => (
          <li key={index} className="text-yellow-400/90">
            <span className="font-semibold">{warning.api}:</span> {warning.message}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WarningsDisplay;
