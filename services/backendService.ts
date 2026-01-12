/**
 * Backend API Service
 * Handles all communication with the CloudSentinel backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface ScanStartResponse {
  scan_id: string;
  cloud: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  credential_status: 'valid' | 'not_valid';
  message: string;
}

export interface ScanStatusResponse {
  scan_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  cloud: string;
  timestamp: string;
  progress?: string | null;
}

export interface ScanResult {
  scan_id: string;
  cloud: string;
  status: 'completed' | 'failed';
  timestamp: string;
  summary: {
    total_resources: number;
    total_findings: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    risk_score: number;
  };
  findings: Array<{
    resource_type: string;
    resource_id: string;
    affected_asset: string;
    issue: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    file_path: string;
    recommendation: string;
    auto_fix: string;
    category: string;
    file_type: string;
    benchmark?: string;
  }>;
  findings_by_category: Array<{
    name: string;
    count: number;
  }>;
  warnings?: Array<{
    cloud: string;
    api: string;
    severity: string;
    message: string;
  }>;
}

/**
 * Validate credentials and start scan if valid
 * Returns validation result and scan_id if valid
 */
export async function validateCredentials(
  cloud: string,
  credentials: {
    aws?: { accessKeyId: string; secretAccessKey: string };
    azure?: { tenantId: string; clientId: string; clientSecret: string; subscriptionId: string };
    gcp?: { projectId: string; serviceAccountKey: string };
  }
): Promise<{ valid: boolean; message: string; scanId?: string }> {
  // The backend validates credentials before starting the scan
  // If valid, it starts the scan and returns scan_id
  const response = await fetch(`${API_BASE_URL}/api/scan/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      cloud,
      credentials,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to validate credentials' }));
    return {
      valid: false,
      message: error.message || `HTTP error! status: ${response.status}`
    };
  }

  const data: ScanStartResponse = await response.json();
  
  if (data.credential_status === 'not_valid') {
    return {
      valid: false,
      message: data.message || 'Invalid credentials'
    };
  }

  // Credentials are valid and scan has started
  return {
    valid: true,
    message: data.message || 'Credentials validated. Scan started.',
    scanId: data.scan_id
  };
}

/**
 * Start a new security scan
 */
export async function startScan(
  cloud: string,
  credentials: {
    aws?: { accessKeyId: string; secretAccessKey: string };
    azure?: { tenantId: string; clientId: string; clientSecret: string; subscriptionId: string };
    gcp?: { projectId: string; serviceAccountKey: string };
  }
): Promise<ScanStartResponse> {
  const response = await fetch(`${API_BASE_URL}/api/scan/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      cloud,
      credentials,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to start scan' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

/**
 * Get scan status
 */
export async function getScanStatus(scanId: string): Promise<ScanStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/api/scan/${scanId}/status`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to get scan status' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

/**
 * Get scan results
 */
export async function getScanResults(scanId: string): Promise<ScanResult> {
  const response = await fetch(`${API_BASE_URL}/api/scan/${scanId}/results`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to get scan results' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

/**
 * Poll for scan completion
 */
export async function pollScanUntilComplete(
  scanId: string,
  onProgress?: (status: ScanStatusResponse) => void,
  maxWaitTime: number = 300000 // 5 minutes
): Promise<ScanResult> {
  const startTime = Date.now();
  const pollInterval = 2000; // 2 seconds

  while (Date.now() - startTime < maxWaitTime) {
    const status = await getScanStatus(scanId);
    
    if (onProgress) {
      onProgress(status);
    }

    if (status.status === 'completed') {
      return getScanResults(scanId);
    }

    if (status.status === 'failed') {
      throw new Error('Scan failed');
    }

    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, pollInterval));
  }

  throw new Error('Scan timeout: scan did not complete within the expected time');
}

/**
 * Get AI insight for scan results
 */
export async function getAIInsight(scanResult: ScanResult): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/ai/insight`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      scan_id: scanResult.scan_id,
      findings: scanResult.findings,
      summary: scanResult.summary,
      warnings: scanResult.warnings || [],
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to get AI insight' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.insight || 'AI insight unavailable';
}

/**
 * Get scan history from Supabase
 */
export async function getScanHistory(): Promise<ScanResult[]> {
    const response = await fetch(`${API_BASE_URL}/api/scan/history`);
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Failed to get scan history' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}
