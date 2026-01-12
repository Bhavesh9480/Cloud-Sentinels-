
import React from 'react';
import type { Finding } from '../types.ts';
import { DateIcon, DeviceIdIcon, CategoryIcon, FilePathIcon, FileTypeIcon } from './icons/DetailIcons.tsx';
import { useSettings } from '../contexts/SettingsContext.tsx';

interface FindingsSnapshotProps {
    findings: Finding[];
}

const TableHeader: React.FC<{icon: React.ReactNode, label: string}> = ({icon, label}) => (
    <th className="py-2 pr-3 font-semibold">
        <div className="flex items-center gap-2">
            {icon}
            <span>{label}</span>
        </div>
    </th>
);

const FindingsSnapshot: React.FC<FindingsSnapshotProps> = ({ findings }) => {
    const { settings } = useSettings();

    return (
        <div className="p-6 h-full bg-card-bg rounded-lg backdrop-blur-sm border border-gray-700/50 flex flex-col transition-all duration-300 hover:-translate-y-1">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="font-bold text-lg">Findings Snapshot</h2>
                <select className="border border-gray-700/50 rounded-lg py-1 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary-accent" style={{backgroundColor: 'var(--card-bg)'}}>
                    <option>Daily</option>
                    <option>Weekly</option>
                </select>
            </div>
            <div className="overflow-y-auto flex-grow">
                <table className="w-full text-left text-sm">
                    <thead className="text-text-secondary text-xs uppercase">
                        <tr>
                            <TableHeader icon={<DateIcon />} label="Date" />
                            <TableHeader icon={<DeviceIdIcon />} label="Asset" />
                            <TableHeader icon={<CategoryIcon />} label="Category" />
                            <TableHeader icon={<FilePathIcon />} label="File Path" />
                            <TableHeader icon={<FileTypeIcon />} label="File Type" />
                        </tr>
                    </thead>
                    <tbody>
                        {findings.length > 0 ? findings.slice(0, settings.snapshotRowCount).map((finding, index) => (
                            <tr key={index} className="border-t border-gray-700/50">
                                <td className="py-3 pr-3 text-text-secondary text-xs">{new Date().toLocaleDateString()}</td>
                                <td className="py-3 pr-3 text-text-primary font-medium">{finding.affected_asset}</td>
                                <td className="py-3 pr-3 text-text-primary font-medium">{finding.category}</td>
                                <td className="py-3 pr-3 text-text-secondary truncate max-w-[150px]">{finding.file_path}</td>
                                <td className="py-3 pr-3 text-text-secondary">{finding.file_type}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-text-secondary">No findings to display.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default FindingsSnapshot;