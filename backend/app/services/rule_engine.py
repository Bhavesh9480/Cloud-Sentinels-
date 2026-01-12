"""Cloud-agnostic rule engine."""

from typing import List, Dict, Any
from app.utils.enums import CloudProvider, Severity


class RuleEngine:
    """Cloud-agnostic rule engine for applying security rules."""
    
    @staticmethod
    def apply_rules(
        cloud: CloudProvider,
        resources: Dict[str, Any],
        warnings: List[Dict[str, Any]], # Add this parameter
    ) -> List[Dict[str, Any]]:
        """
        Apply security rules based on cloud provider.
        Delegates to cloud-specific rule engines.
        """
        if cloud == CloudProvider.AWS:
            from app.services.aws.rules import apply_aws_rules
            return apply_aws_rules(resources, warnings) # Pass warnings
        elif cloud == CloudProvider.AZURE:
            from app.services.azure.rules import apply_azure_rules
            return apply_azure_rules(resources, warnings) # Pass warnings
        elif cloud == CloudProvider.GCP:
            from app.services.gcp.rules import apply_gcp_rules
            return apply_gcp_rules(resources, warnings) # Pass warnings
        else:
            return []
