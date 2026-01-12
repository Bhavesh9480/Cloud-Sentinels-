# CloudSentinel API Usage Guide

## Starting a Scan

### 1. Start Scan (Validates Credentials First)

```bash
POST /api/scan/start
Content-Type: application/json

{
  "cloud": "aws",
  "credentials": {
    "aws": {
      "accessKeyId": "AKIA...",
      "secretAccessKey": "..."
    }
  }
}
```

**Response:**
```json
{
  "scan_id": "scan-abc123",
  "cloud": "aws",
  "status": "running",
  "credential_status": "valid",
  "message": "Credentials validated. Scan started."
}
```

**If credentials are invalid:**
```json
{
  "scan_id": "",
  "cloud": "aws",
  "status": "failed",
  "credential_status": "not_valid",
  "message": "AWS credential validation failed: InvalidAccessKeyId"
}
```

### 2. Check Scan Status

```bash
GET /api/scan/{scan_id}/status
```

**Response:**
```json
{
  "scan_id": "scan-abc123",
  "status": "completed",
  "cloud": "aws",
  "timestamp": "2024-01-01T12:00:00Z",
  "progress": null
}
```

### 3. Get Scan Results

```bash
GET /api/scan/{scan_id}/results
```

**Response:**
```json
{
  "scan_id": "scan-abc123",
  "cloud": "aws",
  "status": "completed",
  "timestamp": "2024-01-01T12:00:00Z",
  "summary": {
    "total_resources": 150,
    "total_findings": 29,
    "critical": 4,
    "high": 8,
    "medium": 12,
    "low": 5,
    "risk_score": 74
  },
  "findings": [
    {
      "resource_type": "AWS::S3::Bucket",
      "resource_id": "prod-customer-data",
      "affected_asset": "prod-customer-data",
      "issue": "Public S3 Bucket with Write Access",
      "severity": "critical",
      "file_path": "s3://prod-customer-data",
      "recommendation": "Update the S3 bucket policy to restrict public write access.",
      "auto_fix": "aws s3api put-public-access-block...",
      "category": "Storage",
      "file_type": "Bucket",
      "benchmark": "CIS 1.2"
    }
  ],
  "findings_by_category": [
    {"name": "IAM", "count": 8},
    {"name": "Network", "count": 6}
  ],
  "warnings": [
    {
      "cloud": "aws",
      "api": "iam:GetAccountAuthorizationDetails",
      "severity": "warning",
      "message": "Enable or allow permission for iam:GetAccountAuthorizationDetails to fetch more precise data"
    }
  ]
}
```

## Getting AI Insights

```bash
POST /api/ai/insight
Content-Type: application/json

{
  "scan_id": "scan-abc123",
  "findings": [...],
  "summary": {...},
  "warnings": [...]
}
```

**Response:**
```json
{
  "insight": "## Security Posture\n\nYour cloud security scan...",
  "status": "success"
}
```

## Dashboard Statistics

```bash
GET /api/dashboard/stats
```

**Response:**
```json
{
  "total_scans": 10,
  "completed_scans": 8,
  "failed_scans": 2,
  "average_risk_score": 45.5,
  "severity_distribution": {
    "critical": 12,
    "high": 25,
    "medium": 40,
    "low": 15
  },
  "cloud_distribution": {
    "aws": 5,
    "azure": 3,
    "gcp": 2
  }
}
```

## Example Frontend Integration

The frontend should update `triggerBackendScan` to:

```typescript
const triggerBackendScan = async (
  cloud: CloudProvider, 
  credentials: Credentials
): Promise<ScanResult> => {
  // 1. Start scan
  const startResponse = await fetch('http://localhost:8000/api/scan/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cloud, credentials })
  });
  
  const { scan_id, credential_status } = await startResponse.json();
  
  if (credential_status !== 'valid') {
    throw new Error('Invalid credentials');
  }
  
  // 2. Poll for completion
  let status = 'running';
  while (status === 'running' || status === 'pending') {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const statusResponse = await fetch(`http://localhost:8000/api/scan/${scan_id}/status`);
    const statusData = await statusResponse.json();
    status = statusData.status;
  }
  
  // 3. Get results
  const resultsResponse = await fetch(`http://localhost:8000/api/scan/${scan_id}/results`);
  return await resultsResponse.json();
};
```
