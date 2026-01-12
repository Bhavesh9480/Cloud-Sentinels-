import React, { useState, useMemo, useEffect } from 'react';
import type { ScanResult, Severity } from '../types.ts';
import { SEVERITIES } from '../types.ts';
import FindingsTable from './FindingsTable.tsx';
import InfoTable from './InfoTable.tsx';
import { AwsIcon, AzureIcon, GcpIcon } from './icons/CloudIcons.tsx';
import { SearchIcon } from './icons/MiscIcons.tsx';

interface IssuesViewProps {
    scanResult: ScanResult;
}

const CloudProviderHeader: React.FC<{ cloud: ScanResult['cloud'] }> = ({ cloud }) => {
    const config = {
        aws: { Icon: AwsIcon, name: "Amazon Web Services" },
        azure: { Icon: AzureIcon, name: "Microsoft Azure" },
        gcp: { Icon: GcpIcon, name: "Google Cloud Platform" },
    };
    const { Icon, name } = config[cloud];
    return (
        <div className="flex items-center gap-4">
            <Icon className="w-12 h-12" />
            <div>
                <p className="text-text-secondary text-sm">Detailed Findings Report</p>
                <h2 className="text-2xl font-bold text-text-primary">{name}</h2>
            </div>
        </div>
    );
};

const severityOrder: Severity[] = [SEVERITIES.Critical, SEVERITIES.High, SEVERITIES.Medium, SEVERITIES.Low];

const IssuesView: React.FC<IssuesViewProps> = ({ scanResult }) => {
    const [severityFilter, setSeverityFilter] = useState<Severity | 'all' | 'info'>('all');
    const [categoryFilter, setCategoryFilter] = useState<string | 'all'>('all');
    const [searchTerm, setSearchTerm] = useState('');

    const { summary, findings, cloud, warnings } = scanResult;

    // Reset filters when the scanResult (i.e., the report being viewed) changes.
    useEffect(() => {
        setSeverityFilter('all');
        setSearchTerm('');
        setCategoryFilter('all');
    }, [scanResult.scan_id]);

    const filteredFindings = useMemo(() => {
        if (severityFilter === 'info') return [];
        return findings
            .filter(finding => {
                // Apply severity filter
                if (severityFilter !== 'all') {
                    if (finding.severity !== severityFilter) return false;
                }
                // Apply category filter
                if (categoryFilter !== 'all') {
                    if (finding.category !== categoryFilter) return false;
                }
                return true;
            })
            .filter(finding => {
                const lowerSearchTerm = searchTerm.toLowerCase();
                return (
                    finding.resource_id.toLowerCase().includes(lowerSearchTerm) ||
                    finding.issue.toLowerCase().includes(lowerSearchTerm) ||
                    finding.category.toLowerCase().includes(lowerSearchTerm)
                );
            });
    }, [findings, severityFilter, categoryFilter, searchTerm]);

    const filteredWarnings = useMemo(() => {
        if (severityFilter !== 'info' || !warnings) return [];
        if (!searchTerm) return warnings;
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return warnings.filter(warning =>
            warning.cloud.toLowerCase().includes(lowerCaseSearchTerm) ||
            warning.api.toLowerCase().includes(lowerCaseSearchTerm) ||
            warning.message.toLowerCase().includes(lowerCaseSearchTerm)
        );
    }, [warnings, severityFilter, searchTerm]);

    return (
        <div className="space-y-6 lg:space-y-8 animate-fade-in">
            <CloudProviderHeader cloud={cloud} />

            <div className="bg-card-bg border border-gray-700/50 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        onClick={() => {
                            setSeverityFilter('all');
                            setCategoryFilter('all'); // Reset category filter when severity changes
                        }}
                        className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all hover:-translate-y-0.5 ${severityFilter === 'all' && categoryFilter === 'all' ? 'bg-primary-accent text-white' : 'bg-dark-bg text-text-secondary hover:bg-gray-700/50'}`}
                    >
                        All ({summary.total_findings})
                    </button>
                    {severityOrder.map(sev => (
                        <button
                            key={sev}
                            onClick={() => {
                                setSeverityFilter(sev);
                                setCategoryFilter('all'); // Reset category filter when severity changes
                            }}
                            className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all capitalize hover:-translate-y-0.5 ${severityFilter === sev && categoryFilter === 'all' ? 'bg-primary-accent text-white' : 'bg-dark-bg text-text-secondary hover:bg-gray-700/50'}`}
                        >
                            {sev} ({summary[sev]})
                        </button>
                    ))}
                    <button
                        onClick={() => {
                            setCategoryFilter('IAM');
                            setSeverityFilter('all'); // Reset severity filter when category changes
                        }}
                        className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all hover:-translate-y-0.5 ${categoryFilter === 'IAM' ? 'bg-primary-accent text-white' : 'bg-dark-bg text-text-secondary hover:bg-gray-700/50'}`}
                    >
                        IAM
                    </button>
                    {warnings && warnings.length > 0 && (
                         <button
                            onClick={() => setSeverityFilter('info')}
                            className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all hover:-translate-y-0.05 ${severityFilter === 'info' ? 'bg-blue-600 text-white' : 'bg-dark-bg text-text-secondary hover:bg-gray-700/50'}`}
                        >
                            Info ({warnings.length})
                        </button>
                    )}
                </div>
                <div className="relative w-full sm:w-64">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                    <input
                        type="text"
                        placeholder={severityFilter === 'info' ? "Filter messages..." : "Filter findings..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-[#24273A] border border-gray-700/50 rounded-lg py-2 pl-10 pr-4 text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary-accent"
                    />
                </div>
            </div>
            
            {severityFilter !== 'info' ? (
                <>
                    <h3 className="text-lg font-semibold text-text-primary pt-4">
                        {filteredFindings.length} {filteredFindings.length === 1 ? 'Issue' : 'Issues'} Identified
                    </h3>
                    <FindingsTable findings={filteredFindings} />
                </>
            ) : (
                <>
                    <h3 className="text-lg font-semibold text-text-primary pt-4">
                        {filteredWarnings.length} {filteredWarnings.length === 1 ? 'Message' : 'Messages'} Found
                    </h3>
                    <InfoTable warnings={filteredWarnings} />
                </>
            )}
        </div>
    );
};

export default IssuesView;