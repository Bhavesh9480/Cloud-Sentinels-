
export const CLOUD_PROVIDERS = {
  AWS: 'aws',
  AZURE: 'azure',
  GCP: 'gcp',
} as const;
export type CloudProvider = typeof CLOUD_PROVIDERS[keyof typeof CLOUD_PROVIDERS];


export const SEVERITIES = {
  Critical: 'critical',
  High: 'high',
  Medium: 'medium',
  Low: 'low',
} as const;
export type Severity = typeof SEVERITIES[keyof typeof SEVERITIES];

export interface Summary {
  total_resources: number;
  total_findings: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  risk_score: number; // New field for Risk Score Gauge
}

export interface FindingCategory {
    name: string;
    count: number;
}

export interface Finding {
  resource_type: string;
  resource_id: string;
  affected_asset: string;
  issue: string;
  severity: Severity;
  file_path: string;
  recommendation: string;
  auto_fix: string;
  category: string;
  file_type: string;
  benchmark?: string;
}

export interface ScanResult {
  scan_id: string;
  cloud: CloudProvider;
  status: 'completed' | 'failed';
  timestamp: string;
  summary: Summary;
  findings: Finding[];
  findings_by_category: FindingCategory[];
  warnings?: Array<{
    cloud: string;
    api: string;
    severity: string;
    message: string;
  }>;
}

export type Credentials = {
  aws: { accessKeyId: string; secretAccessKey: string };
  azure: { tenantId: string; clientId: string; clientSecret: string; subscriptionId: string };
  gcp: { projectId: string; serviceAccountKey: string };
};

export interface DetailedError {
    message: string;
    reason?: string;
    domain?: string;
    metadata?: { key: string; value: string }[];
}