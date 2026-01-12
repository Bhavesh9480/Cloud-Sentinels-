
import React from 'react';
import type { ScanResult, Finding } from '../types.ts';
import CurrentRisk from './CurrentRisk.tsx';
import RiskScore from './RiskScore.tsx';
import ThreatSummary from './ThreatSummary.tsx';
import FindingsByCategory from './ThreatsBySource.tsx';
import FindingsSnapshot from './ThreatDetails.tsx';
import ThreatsByAsset from './ThreatByDevice.tsx';
import AISummary from './AISummary.tsx';
import WarningsDisplay from './WarningsDisplay.tsx';

interface DashboardProps {
  scanResult: ScanResult | null;
  aiSummary: string | null;
  isAiLoading: boolean;
}

const processAssetData = (findings: Finding[]) => {
    if (!findings || findings.length === 0) return [];

    const assetMap = new Map<string, number>();
    findings.forEach(finding => {
        const assetId = finding.affected_asset || 'unknown-asset';
        assetMap.set(assetId, (assetMap.get(assetId) || 0) + 1);
    });

    const totalFindings = findings.length;

    return Array.from(assetMap.entries()).map(([assetId, count]) => ({
        id: assetId,
        count,
        percentage: Math.round((count / totalFindings) * 100),
    })).sort((a, b) => b.count - a.count);
};

const Dashboard: React.FC<DashboardProps> = ({ scanResult, aiSummary, isAiLoading }) => {
  if (!scanResult) {
    return (
      <div className="text-center p-12 bg-card-bg rounded-lg border border-gray-700/50 animate-fade-in">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Welcome to Cloud Sentinels</h2>
        <p className="text-text-secondary max-w-md mx-auto">
          Your centralized security dashboard. Please start a new scan from the sidebar to analyze your cloud environment.
        </p>
      </div>
    );
  }

  const { summary, findings, findings_by_category } = scanResult;
  const assetThreatData = processAssetData(findings);

  return (
    <div className="grid grid-cols-12 gap-6 animate-fade-in">
      {/* AI Summary Row */}
      <div className="col-span-12">
        <AISummary summary={aiSummary} isLoading={isAiLoading} />
      </div>
      
      {/* Warnings Row */}
      <div className="col-span-12">
        <WarningsDisplay warnings={scanResult.warnings} />
      </div>

      {/* Row 1 */}
      <div className="col-span-12 lg:col-span-8">
        <CurrentRisk summary={summary} />
      </div>
      <div className="col-span-12 lg:col-span-4">
        <RiskScore score={summary.risk_score} />
      </div>

      {/* Row 2 */}
      <div className="col-span-12 lg:col-span-8">
        <ThreatSummary findings={findings} />
      </div>
      <div className="col-span-12 lg:col-span-4">
        <FindingsByCategory data={findings_by_category} />
      </div>

      {/* Row 3 */}
      <div className="col-span-12 lg:col-span-8">
        <FindingsSnapshot findings={findings} />
      </div>
      <div className="col-span-12 lg:col-span-4">
        <ThreatsByAsset data={assetThreatData} />
      </div>
    </div>
  );
};

export default Dashboard;