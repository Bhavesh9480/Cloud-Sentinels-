"""Compliance mapping engine."""

from typing import List, Dict, Any, Optional
from app.utils.enums import ComplianceFramework


class ComplianceEngine:
    """Engine for mapping findings to compliance frameworks."""
    
    # Mapping of common issues to compliance controls
    COMPLIANCE_MAPPINGS = {
        "CIS": {
            "S3 Public Access": "CIS 1.2",
            "SSH Open to World": "CIS 4.1",
            "IAM Inactive Users": "CIS 1.16",
            "EC2 No Security Group": "CIS 4.2",
            "Storage Public Access": "CIS 3.1",
            "NSG SSH Open": "CIS 6.1",
            "VM Security Config": "CIS 6.2",
            "Excessive Role Assignments": "CIS 1.1",
            "GCS Public Bucket": "CIS 1.2",
            "Firewall SSH Open": "CIS 3.1",
            "Instance No Tags": "CIS 3.2",
            "Overly Permissive IAM": "CIS 1.1",
        },
        "NIST": {
            "S3 Public Access": "NIST AC-3",
            "SSH Open to World": "NIST AC-4",
            "IAM Inactive Users": "NIST IA-4",
            "EC2 No Security Group": "NIST SC-7",
            "Storage Public Access": "NIST AC-3",
            "NSG SSH Open": "NIST AC-4",
            "VM Security Config": "NIST SC-7",
            "Excessive Role Assignments": "NIST AC-2",
            "GCS Public Bucket": "NIST AC-3",
            "Firewall SSH Open": "NIST AC-4",
            "Instance No Tags": "NIST CM-2",
            "Overly Permissive IAM": "NIST AC-2",
        },
    }
    
    @staticmethod
    def map_finding_to_compliance(
        finding: Dict[str, Any],
    ) -> Dict[str, Optional[str]]:
        """
        Map a finding to compliance frameworks.
        Returns dict with CIS and NIST control IDs.
        """
        issue = finding.get("issue", "")
        benchmark = finding.get("benchmark")
        
        # Try to extract from existing benchmark
        if benchmark:
            if benchmark.startswith("CIS"):
                cis_control = benchmark
            else:
                cis_control = ComplianceEngine.COMPLIANCE_MAPPINGS["CIS"].get(issue)
        else:
            cis_control = ComplianceEngine.COMPLIANCE_MAPPINGS["CIS"].get(issue)
        
        nist_control = ComplianceEngine.COMPLIANCE_MAPPINGS["NIST"].get(issue)
        
        return {
            "CIS": cis_control,
            "NIST": nist_control,
        }
    
    @staticmethod
    def enrich_findings_with_compliance(
        findings: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """Enrich findings with compliance mappings."""
        enriched = []
        for finding in findings:
            compliance = ComplianceEngine.map_finding_to_compliance(finding)
            finding_copy = finding.copy()
            finding_copy["compliance_mappings"] = compliance
            if compliance.get("CIS"):
                finding_copy["benchmark"] = compliance["CIS"]
            enriched.append(finding_copy)
        return enriched
