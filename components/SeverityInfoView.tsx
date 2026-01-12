
import React from 'react';
import { SEVERITIES } from '../types.ts';

const FactorCard: React.FC<{ title: string; description: string; data: { condition: string; score: string }[] }> = ({ title, description, data }) => (
    <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 transition-all duration-300 hover:-translate-y-1">
        <h3 className="text-lg font-semibold text-sky-300">{title}</h3>
        <p className="text-gray-400 mt-1 mb-4 text-sm">{description}</p>
        <div className="flow-root">
            <ul className="divide-y divide-gray-700/50">
                {data.map(item => (
                    <li key={item.condition} className="py-2 flex justify-between items-center">
                        <span className="text-gray-300">{item.condition}</span>
                        <span className="font-mono text-lime-400 bg-lime-900/50 px-2 py-0.5 rounded-md text-xs">{item.score}</span>
                    </li>
                ))}
            </ul>
        </div>
    </div>
);

const SeverityMappingTable: React.FC = () => {
    const severityConfig = {
        [SEVERITIES.Critical]: { color: 'text-red-400', range: '17 – 20' },
        [SEVERITIES.High]: { color: 'text-orange-400', range: '13 – 16' },
        [SEVERITIES.Medium]: { color: 'text-yellow-400', range: '8 – 12' },
        [SEVERITIES.Low]: { color: 'text-sky-400', range: '≤ 7' },
    };

    return (
         <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 transition-all duration-300 hover:-translate-y-1">
            <h3 className="text-lg font-semibold text-sky-300">Final Score → Severity Mapping</h3>
            <p className="text-gray-400 mt-1 mb-4 text-sm">The total score is the sum of all 5 factors (max score of 20).</p>
            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-gray-700/50">
                        <th className="py-2 font-semibold text-gray-300">Score Range</th>
                        <th className="py-2 font-semibold text-gray-300">Severity</th>
                    </tr>
                </thead>
                <tbody>
                    {Object.entries(severityConfig).map(([severity, config]) => (
                         <tr key={severity} className="border-t border-gray-700/50">
                            <td className="py-3 font-mono text-gray-300">{config.range}</td>
                            <td className={`py-3 font-semibold capitalize ${config.color}`}>{severity}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const factorData = {
    exposure: [
        { condition: "Public / Internet-facing", score: "+4" },
        { condition: "Accessible within VPC", score: "+3" },
        { condition: "Internal only", score: "+2" },
        { condition: "Restricted (IAM / private)", score: "+1" },
    ],
    privilege: [
        { condition: "Admin / Owner", score: "+4" },
        { condition: "Write / Modify", score: "+3" },
        { condition: "Read-only", score: "+2" },
        { condition: "No direct access", score: "+1" },
    ],
    sensitivity: [
        { condition: "Secrets / Credentials", score: "+4" },
        { condition: "PII / Financial", score: "+3" },
        { condition: "Logs / Metadata", score: "+2" },
        { condition: "Non-sensitive", score: "+1" },
    ],
    exploitability: [
        { condition: "No auth required", score: "+4" },
        { condition: "Weak auth", score: "+3" },
        { condition: "Auth required", score: "+2" },
        { condition: "Hard to exploit", score: "+1" },
    ],
    blastRadius: [
        { condition: "Org-wide", score: "+4" },
        { condition: "Project-wide", score: "+3" },
        { condition: "Service-specific", score: "+2" },
        { condition: "Single resource", score: "+1" },
    ],
};

const SeverityInfoView: React.FC = () => {
  return (
    <div className="space-y-8 animate-fade-in">
        <div>
            <h2 className="text-2xl font-bold text-gray-200">Severity Scoring Model</h2>
            <p className="text-gray-400 mt-2 max-w-3xl">
                Cloud Sentinels' AI analysis engine determines severity by answering one question: "How dangerous is this misconfiguration if exploited?" This model is based on impact, exploitability, and exposure, not just the number of affected resources.
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <FactorCard title="1. Exposure Level" description="The most critical factor: who can access the resource?" data={factorData.exposure} />
            <FactorCard title="2. Privilege Level" description="What level of access is granted by the misconfiguration?" data={factorData.privilege} />
            <FactorCard title="3. Data Sensitivity" description="How sensitive is the data potentially exposed?" data={factorData.sensitivity} />
            <FactorCard title="4. Exploitability" description="How easily can an attacker exploit this weakness?" data={factorData.exploitability} />
            <FactorCard title="5. Blast Radius" description="What is the potential scope of impact if compromised?" data={factorData.blastRadius} />
            <SeverityMappingTable />
        </div>
    </div>
  );
};

export default SeverityInfoView;