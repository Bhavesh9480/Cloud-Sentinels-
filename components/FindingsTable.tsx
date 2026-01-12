
import React, { useState } from 'react';
import type { Finding } from '../types.ts';
import { SEVERITIES } from '../types.ts';
import { CopyIcon, ChevronDownIcon } from './icons/MiscIcons.tsx';

const severityConfig = {
    [SEVERITIES.Critical]: { color: 'text-red-300', bg: 'bg-red-800/50', dot: 'bg-red-400', border: 'border-red-500' },
    [SEVERITIES.High]: { color: 'text-orange-300', bg: 'bg-orange-800/50', dot: 'bg-orange-400', border: 'border-orange-500' },
    [SEVERITIES.Medium]: { color: 'text-yellow-300', bg: 'bg-yellow-800/50', dot: 'bg-yellow-400', border: 'border-yellow-500' },
    [SEVERITIES.Low]: { color: 'text-sky-300', bg: 'bg-sky-800/50', dot: 'bg-sky-400', border: 'border-sky-500' },
};

const CheckIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
    </svg>
);

const FindingRow: React.FC<{ finding: Finding; index: number }> = ({ finding, index }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const config = severityConfig[finding.severity] || severityConfig[SEVERITIES.Low];
    
    const handleCopy = () => {
        navigator.clipboard.writeText(finding.auto_fix);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
    };

    return (
        <>
            <tr 
                className={`cursor-pointer transition-colors duration-200 border-t border-gray-700/50 ${isExpanded ? 'bg-gray-700/30' : 'hover:bg-gray-800/50'}`}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <td className={`p-0 w-36`}>
                    <div className={`flex items-center gap-3 h-full px-4 py-3 ${config.bg}`}>
                        <div className={`w-2.5 h-2.5 rounded-full ${config.dot}`}></div>
                        <span className={`font-semibold capitalize ${config.color}`}>{finding.severity}</span>
                    </div>
                </td>
                <td className="px-4 py-3 text-gray-300 font-mono text-xs max-w-xs truncate">{finding.resource_id}</td>
                <td className="px-4 py-3 text-gray-300 max-w-sm truncate">{finding.issue}</td>
                <td className="px-4 py-3 text-gray-400">{finding.benchmark}</td>
                <td className="px-4 py-3">
                    <ChevronDownIcon className={`w-5 h-5 text-gray-500 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </td>
            </tr>
            {isExpanded && (
                <tr className="bg-gray-900/50 border-t border-gray-700/50">
                    <td colSpan={5} className="p-0">
                        <div className={`p-5 border-l-4 ${config.border}`}>
                            <h4 className="font-semibold text-gray-200 mb-2">Recommendation</h4>
                            <p className="text-gray-400 text-sm mb-4">{finding.recommendation}</p>
                            <h4 className="font-semibold text-gray-200 mb-2">Auto-Fix (CLI)</h4>
                            <div className="flex items-center gap-4 bg-black/50 p-3 rounded-md font-mono text-xs text-lime-300">
                                <span className="flex-1 whitespace-pre-wrap break-all">{finding.auto_fix}</span>
                                <button onClick={handleCopy} className="p-2 rounded-md bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 transition-colors">
                                    {isCopied ? <CheckIcon className="w-4 h-4 text-lime-400" /> : <CopyIcon className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </td>
                </tr>
            )}
        </>
    );
};

const FindingsTable: React.FC<{ findings: Finding[] }> = ({ findings }) => {
    return (
        <div className="bg-[rgba(23,29,41,0.5)] rounded-lg backdrop-blur-sm border border-gray-500/20 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm table-fixed">
                    <thead className="bg-gray-900/50 text-gray-400 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium w-40">Severity</th>
                            <th className="p-4 font-medium w-1/3">Resource ID</th>
                            <th className="p-4 font-medium">Issue</th>
                            <th className="p-4 font-medium w-24">Benchmark</th>
                            <th className="p-4 w-12"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {findings.map((finding, index) => (
                            <FindingRow key={`${finding.resource_id}-${index}`} finding={finding} index={index} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default FindingsTable;