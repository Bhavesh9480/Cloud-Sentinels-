"""Scan orchestrator that coordinates all cloud scans."""

import asyncio
from typing import Dict, Any, List
from app.utils.enums import CloudProvider, ScanStatus
from app.utils.helpers import generate_scan_id, get_timestamp
from app.services.aws.executor import execute_aws_scan
from app.services.aws.validator import validate_aws_credentials
from app.services.azure.executor import execute_azure_scan
from app.services.azure.validator import validate_azure_credentials
from app.services.gcp.executor import execute_gcp_scan
from app.services.gcp.validator import validate_gcp_credentials
from app.services.rule_engine import RuleEngine
from app.services.risk_engine import RiskEngine
from app.services.compliance_engine import ComplianceEngine
from app.services.normalizer import Normalizer
from app.services.supabase_service import save_scan_result


class ScanOrchestrator:
    """Orchestrates the complete scan process."""
    
    @staticmethod
    def validate_credentials(
        cloud: CloudProvider,
        credentials: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Validate credentials for the specified cloud provider.
        Returns dict with 'valid' bool and message.
        """
        if cloud == CloudProvider.AWS:
            aws_creds = credentials.get("aws", {})
            if not aws_creds.get("accessKeyId") or not aws_creds.get("secretAccessKey"):
                return {"valid": False, "message": "AWS credentials not provided"}
            return validate_aws_credentials(
                access_key_id=aws_creds["accessKeyId"],
                secret_access_key=aws_creds["secretAccessKey"],
            )
        
        elif cloud == CloudProvider.AZURE:
            azure_creds = credentials.get("azure", {})
            if not all([
                azure_creds.get("tenantId"),
                azure_creds.get("clientId"),
                azure_creds.get("clientSecret"),
                azure_creds.get("subscriptionId"),
            ]):
                return {"valid": False, "message": "Azure credentials not provided"}
            return validate_azure_credentials(
                tenant_id=azure_creds["tenantId"],
                client_id=azure_creds["clientId"],
                client_secret=azure_creds["clientSecret"],
                subscription_id=azure_creds["subscriptionId"],
            )
        
        elif cloud == CloudProvider.GCP:
            gcp_creds = credentials.get("gcp", {})
            if not gcp_creds.get("projectId") or not gcp_creds.get("serviceAccountKey"):
                return {"valid": False, "message": "GCP credentials not provided"}
            return validate_gcp_credentials(
                project_id=gcp_creds["projectId"],
                service_account_key=gcp_creds["serviceAccountKey"],
            )
        
        return {"valid": False, "message": "Unknown cloud provider"}
    
    @staticmethod
    def execute_scan(
        scan_id: str,
        cloud: CloudProvider,
        credentials: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Execute a complete scan for the specified cloud provider.
        Returns scan results with findings, summary, and warnings.
        """
        # Execute cloud-specific scan
        if cloud == CloudProvider.AWS:
            aws_creds = credentials.get("aws", {})
            scan_result = execute_aws_scan(
                access_key_id=aws_creds["accessKeyId"],
                secret_access_key=aws_creds["secretAccessKey"],
            )
        elif cloud == CloudProvider.AZURE:
            azure_creds = credentials.get("azure", {})
            scan_result = execute_azure_scan(
                tenant_id=azure_creds["tenantId"],
                client_id=azure_creds["clientId"],
                client_secret=azure_creds["clientSecret"],
                subscription_id=azure_creds["subscriptionId"],
            )
        elif cloud == CloudProvider.GCP.value:
             print(">>> GCP scan triggered")
             gcp_creds = credentials.get("gcp", {})
             scan_result = execute_gcp_scan(
                project_id=gcp_creds["projectId"],
                service_account_key=gcp_creds["serviceAccountKey"],
                

            )
        else:
            return {
                "resources": {},
                "findings": [],
                "warnings": [],
            }
        
        resources = scan_result.get("resources", {})
        raw_findings = scan_result.get("findings", [])  # cloud executors may still return some findings
        warnings = scan_result.get("warnings", [])

        # NEW: Run rule engine on discovered resources
        rule_findings = RuleEngine.apply_rules(cloud, resources, warnings)

        # Merge any executor findings + rule findings
        findings = raw_findings + rule_findings
        
        # Normalize findings
        normalized_findings = Normalizer.normalize_findings(cloud, findings)

        
        
        # Enrich with compliance mappings
        enriched_findings = ComplianceEngine.enrich_findings_with_compliance(normalized_findings)
        
        # Calculate summary
        severity_dist = RiskEngine.get_severity_distribution(enriched_findings)
        risk_score = RiskEngine.calculate_risk_score_from_findings(enriched_findings)
        total_resources = Normalizer.calculate_total_resources(cloud, resources)
        findings_by_category = Normalizer.calculate_findings_by_category(enriched_findings)
        
        summary = {
            "total_resources": total_resources,
            "total_findings": len(enriched_findings),
            "critical": severity_dist["critical"],
            "high": severity_dist["high"],
            "medium": severity_dist["medium"],
            "low": severity_dist["low"],
            "info": severity_dist["info"],
            "risk_score": risk_score,
        }
        
        result = {
            "scan_id": scan_id,
            "cloud": cloud,
            "status": ScanStatus.COMPLETED,
            "timestamp": get_timestamp(),
            "summary": summary,
            "findings": enriched_findings,
            "findings_by_category": findings_by_category,
            "warnings": warnings,
        }
        
        save_scan_result(result)
        
        return result
