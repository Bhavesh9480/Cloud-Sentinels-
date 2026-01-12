# Services Directory

## Active Services

- **backendService.ts** - Main service for communicating with the CloudSentinel backend API
  - `startScan()` - Start a new security scan with credential validation
  - `getScanStatus()` - Get current scan status
  - `getScanResults()` - Get complete scan results
  - `pollScanUntilComplete()` - Poll for scan completion
  - `getAIInsight()` - Get AI-generated insights

- **geminiService.ts** - Legacy AI service (deprecated, use backend API instead)

## Deprecated Services

The following services are no longer used and can be removed:
- `awsScanner.ts` - Cloud scanning now handled by backend
- `azureScanner.ts` - Cloud scanning now handled by backend
- `gcpScanner.ts` - Cloud scanning now handled by backend
- `backendSimulator.ts` - No longer needed, using real backend
- `realBackendLogic.ts` - Empty file, can be removed

All cloud provider interactions are now handled by the backend API at `http://localhost:8000`.
