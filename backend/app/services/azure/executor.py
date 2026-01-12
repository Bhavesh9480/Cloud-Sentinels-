"""Azure scan executor."""

from typing import Dict, List, Any
from app.services.azure.validator import validate_azure_credentials
from app.services.azure.discovery import discover_azure_resources
from app.services.azure.rules import apply_azure_rules


def execute_azure_scan(
    tenant_id: str,
    client_id: str,
    client_secret: str,
    subscription_id: str,
) -> Dict[str, Any]:
    """
    Execute complete Azure scan.
    Returns resources, findings, and warnings.
    """
    warnings: List[Dict[str, Any]] = []
    
    # Discover resources (with multi-API pattern)
    resources = discover_azure_resources(
        tenant_id=tenant_id,
        client_id=client_id,
        client_secret=client_secret,
        subscription_id=subscription_id,
        warnings=warnings,
    )
    
    # Apply security rules
    findings = apply_azure_rules(resources, warnings)
    
    return {
        "resources": resources,
        "findings": findings,
        "warnings": warnings,
    }
