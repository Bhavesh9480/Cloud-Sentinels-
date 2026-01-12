
import React from 'react';

interface InfoWarning {
  cloud: string;
  api: string;
  severity: string;
  message: string;
}

interface InfoTableProps {
    warnings: InfoWarning[];
}

const InfoTable: React.FC<InfoTableProps> = ({ warnings }) => {
    if (!warnings || warnings.length === 0) {
        return (
            <div className="bg-[rgba(23,29,41,0.5)] rounded-lg backdrop-blur-sm border border-gray-500/20 p-8 text-center text-gray-400">
                No informational messages or warnings were found for this scan.
            </div>
        );
    }

    return (
        <div className="bg-[rgba(23,29,41,0.5)] rounded-lg backdrop-blur-sm border border-gray-500/20 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-900/50 text-gray-400 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4 font-medium w-24">Cloud</th>
                            <th className="p-4 font-medium w-48">API</th>
                            <th className="p-4 font-medium">Message</th>
                        </tr>
                    </thead>
                    <tbody>
                        {warnings.map((warning, index) => (
                            <tr key={index} className="border-t border-gray-700/50 hover:bg-gray-800/50">
                                <td className="px-4 py-3 text-gray-300 capitalize">{warning.cloud}</td>
                                <td className="px-4 py-3 text-gray-300 font-mono text-xs">{warning.api}</td>
                                <td className="px-4 py-3 text-gray-300">{warning.message}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InfoTable;
