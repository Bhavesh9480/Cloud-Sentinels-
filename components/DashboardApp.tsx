
import React, { useState, useEffect } from 'react';
import type { ScanResult, CloudProvider, Credentials, DetailedError } from '../types.ts';
import Header from './Header.tsx';
import Dashboard from './Dashboard.tsx';
import IssuesView from './IssuesView.tsx';
import ErrorDisplay from './ErrorDisplay.tsx';
import { LoaderIcon } from './icons/StatusIcons.tsx';
import Sidebar from './Sidebar.tsx';
import NewScanModal from './NewScanModal.tsx';
import { 
  startScan, 
  pollScanUntilComplete, 
  getAIInsight,
  getScanHistory,
  type ScanStartResponse,
  type ScanStatusResponse 
} from '../services/backendService.ts';
import SeverityInfoView from './SeverityInfoView.tsx';
import ScanLogicView from './ScanLogicView.tsx';
import SettingsView from './SettingsView.tsx';
import ScanHistoryView from './ScanHistoryView.tsx';

interface DashboardAppProps {
  onLogout: () => void;
}


const DashboardApp: React.FC<DashboardAppProps> = ({ onLogout }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<DetailedError | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [activeView, setActiveView] = useState<'overview' | 'issues' | 'scoring' | 'logic' | 'settings' | 'scanHistory'>('overview');

  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const fetchHistory = async () => {
    try {
      const history = await getScanHistory();
      setScanHistory(history);
    } catch (error) {
      console.error("Failed to fetch scan history:", error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleStartScan = async (cloud: CloudProvider, credentials: Credentials, existingScanId?: string) => {
    setIsModalOpen(false);
    setIsLoading(true);
    setScanResult(null);
    setAiSummary(null);
    setError(null);
    setActiveView('overview');

    try {
      let scanId: string;
      
      if (existingScanId) {
        // Scan already started during credential validation
        scanId = existingScanId;
        setLoadingMessage(`Scanning ${cloud.toUpperCase()} resources...`);
      } else {
        // Fallback: start scan if scanId not provided
        setLoadingMessage(`Starting scan for ${cloud.toUpperCase()}...`);
        const startResponse: ScanStartResponse = await startScan(cloud, credentials);
        scanId = startResponse.scan_id;
      }
      
      // Step 1: Poll for scan completion
      setLoadingMessage(`Scanning ${cloud.toUpperCase()} resources...`);
      const result = await pollScanUntilComplete(
        scanId,
        (status: ScanStatusResponse) => {
          if (status.status === 'running') {
            setLoadingMessage(`Scanning ${cloud.toUpperCase()} resources... (${status.progress || 'In progress'})`);
          }
        }
      );

      // Step 2: Get AI insight
      setLoadingMessage('Analyzing results with AI...');
      setIsAiLoading(true);
      try {
        const summary = await getAIInsight(result);
        setAiSummary(summary);
      } catch (aiError) {
        console.warn('AI insight failed:', aiError);
        setAiSummary('AI analysis unavailable. Results are still available below.');
      } finally {
        setIsAiLoading(false);
      }

      // Step 3: Update UI with results
      setScanResult(result);
      setScanHistory(prev => [result, ...prev].slice(0, 10)); // Keep last 10 scans
      fetchHistory(); // Refresh history from backend
      setActiveView('overview');

    } catch (err: any) {
      const errorMessage = err.message || 'An unexpected error occurred during the scan.';
      const detailedError: DetailedError = {
        message: errorMessage,
      };
      
      // const failedScan: ScanResult = {
      //   scan_id: `failed-${Date.now()}`,
      //   cloud: cloud,
      //   status: 'failed',
      //   timestamp: new Date().toISOString(),
      //   summary: { total_resources: 0, total_findings: 0, critical: 0, high: 0, medium: 0, low: 0, risk_score: 0 },
      //   findings: [],
      //   findings_by_category: []
      // };
      // setScanHistory(prev => [failedScan, ...prev].slice(0, 10));
      setError(detailedError);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };
  
  const handleNavigate = (view: 'overview' | 'issues' | 'scoring' | 'logic' | 'settings' | 'scanHistory') => {
    if (view === 'issues' && !scanResult) return;
    setActiveView(view);
  };

  const handleNewScanClick = () => {
    setIsModalOpen(true);
  };
  
  const handleViewScanDetail = async (scanToView: ScanResult) => {
    if (scanToView.status === 'completed') {
      setScanResult(scanToView);
      setError(null);
      setActiveView('overview');
      
      // Regenerate AI summary for historical scans
      setAiSummary(null);
      setIsAiLoading(true);
      try {
        const summary = await getAIInsight(scanToView);
        setAiSummary(summary);
      } catch (aiError) {
        console.warn('AI insight failed:', aiError);
        setAiSummary('AI analysis unavailable for this scan.');
      } finally {
        setIsAiLoading(false);
      }
    }
  };

  return (
      <div className="flex min-h-screen bg-dark-bg text-text-primary font-sans">
        <Sidebar 
          activeView={activeView} 
          onNavigate={handleNavigate} 
          onNewScanClick={handleNewScanClick}
          hasScanResult={!!scanResult}
          onLogout={onLogout}
        />
        <div className="flex-1 flex flex-col bg-dark-bg">
          <Header />
          <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full animate-fade-in">
                <LoaderIcon className="w-16 h-16 text-primary-accent" />
                <p className="mt-6 text-xl font-semibold animate-pulse">{loadingMessage}</p>
                <p className="text-text-secondary mt-2">This may take a few moments...</p>
              </div>
            )}
            {error && !isLoading && (
              <ErrorDisplay error={error} />
            )}
            {!isLoading && !error && (
              <>
                {activeView === 'overview' && <Dashboard scanResult={scanResult} aiSummary={aiSummary} isAiLoading={isAiLoading} />}
                {activeView === 'issues' && scanResult && <IssuesView scanResult={scanResult} />}
                {activeView === 'scoring' && <SeverityInfoView />}
                {activeView === 'logic' && <ScanLogicView />}
                {activeView === 'settings' && <SettingsView />}
                {activeView === 'scanHistory' && <ScanHistoryView history={scanHistory} onViewDetail={handleViewScanDetail} />}
                {activeView === 'issues' && !scanResult && (
                   <div className="text-center p-12 bg-card-bg rounded-lg border border-gray-700/50">
                      <h2 className="text-2xl font-bold text-text-primary mb-2">No Issues Data Available</h2>
                      <p className="text-text-secondary">
                          Run a new scan to see detailed findings here.
                      </p>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
        {isModalOpen && (
          <NewScanModal 
            onScan={handleStartScan} 
            onClose={() => setIsModalOpen(false)} 
            isLoading={isLoading} 
          />
        )}
      </div>
  );
};

export default DashboardApp;