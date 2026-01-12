
import React from 'react';
import type { ScanResult } from '../types.ts';
import { AwsIcon, AzureIcon, GcpIcon } from './icons/CloudIcons.tsx';
import { HistoryIcon } from './icons/NavIcons.tsx';

interface ScanHistoryViewProps {
  history: ScanResult[];
  onViewDetail: (scan: ScanResult) => void;
}

const cloudConfig = {
    aws: { Icon: AwsIcon, name: 'AWS' },
    azure: { Icon: AzureIcon, name: 'Azure' },
    gcp: { Icon: GcpIcon, name: 'GCP' },
};

const formatTimestamp = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const ScanHistoryCard: React.FC<{ scan: ScanResult, onViewDetail: (scan: ScanResult) => void }> = ({ scan, onViewDetail }) => {
    const { Icon, name } = cloudConfig[scan.cloud];
    const isCompleted = scan.status === 'completed';
    
    return (
        <div className="bg-card-bg border border-gray-700/50 rounded-lg p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary-accent/50">
            <div className="flex items-center gap-4 w-full sm:w-auto">
                <Icon className="w-10 h-10 flex-shrink-0" />
                <div>
                    <p className="font-semibold text-text-primary">{name} Environment Scan</p>
                    <p className="text-xs text-text-secondary">{formatTimestamp(scan.timestamp)}</p>
                </div>
            </div>
            <div className="flex items-center gap-6 w-full sm:w-auto">
                <div className="text-center">
                    <p className="text-xs text-text-secondary">Findings</p>
                    <p className="font-bold text-lg text-text-primary">{scan.summary.total_findings}</p>
                </div>
                 <div className="text-center">
                    <p className="text-xs text-text-secondary">Status</p>
                    <span className={`px-2.5 py-1 inline-block rounded-full text-xs font-semibold capitalize ${
                        isCompleted ? 'bg-green-800/50 text-green-300' : 'bg-red-800/50 text-red-300'
                    }`}>
                        {scan.status}
                    </span>
                </div>
                <button 
                    onClick={() => onViewDetail(scan)}
                    disabled={!isCompleted}
                    className="px-4 py-2 text-sm font-semibold bg-primary-accent text-white rounded-md transition-opacity hover:bg-opacity-90 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                    View Report
                </button>
            </div>
        </div>
    );
};

const ScanHistoryView: React.FC<ScanHistoryViewProps> = ({ history, onViewDetail }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-200">Scan History</h2>
                <p className="text-gray-400 mt-2 max-w-3xl">
                    Review the results and status of all previously initiated scans.
                </p>
            </div>
            
            {history.length > 0 ? (
                <div className="space-y-4">
                    {history.map(scan => (
                        <ScanHistoryCard key={scan.scan_id} scan={scan} onViewDetail={onViewDetail} />
                    ))}
                </div>
            ) : (
                <div className="text-center p-12 bg-card-bg rounded-lg border border-gray-700/50">
                    <HistoryIcon />
                    <h2 className="text-2xl font-bold text-text-primary mb-2 mt-4">No Scans Yet</h2>
                    <p className="text-text-secondary">
                        Your scan history is empty. Start a new scan to begin.
                    </p>
                </div>
            )}
        </div>
    );
};

export default ScanHistoryView;