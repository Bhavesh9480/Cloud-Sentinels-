"""GCP scan executor."""

from typing import Dict, List, Any
from app.services.gcp.validator import validate_gcp_credentials
from app.services.gcp.discovery import discover_gcp_resources
from app.services.gcp.rules import apply_gcp_rules


def execute_gcp_scan(
    project_id: str,
    service_account_key: str,
) -> Dict[str, Any]:
    """
    Execute complete GCP scan.
    Returns resources, findings, and warnings.
    """
    warnings: List[Dict[str, Any]] = []
    
    # Discover resources (with multi-API pattern)
    resources = discover_gcp_resources(
        project_id=project_id,
        service_account_key=service_account_key,
        warnings=warnings,
    )
    
    # Apply security rules
    findings = apply_gcp_rules(resources, warnings)
    
    return {
        "resources": resources,
        "findings": findings,
        "warnings": warnings,
    }
