"""GCP security rules engine."""

from typing import List, Dict, Any
from app.utils.enums import Severity, FindingCategory


def apply_gcp_rules(resources: Dict[str, Any], warnings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Apply security rules to GCP resources.
    Returns list of findings.
    """
    findings = []
    
    # Rule 1: Check for public storage buckets
    for bucket in resources.get("storage_buckets", []):
        bucket_name = bucket.get("name")
        if not bucket_name:
            warnings.append({
                "cloud": "gcp",
                "api": "storage.googleapis.com",
                "severity": "warning",
                "message": "Bucket name is missing, cannot apply rules."
            })
            continue
        iam_config = bucket.get("iam_configuration", {})
        uniform_access = iam_config.get("uniform_bucket_level_access", False)
        public_prevention = iam_config.get("public_access_prevention")
        
        if not uniform_access or public_prevention != "enforced":
            findings.append({
                "resource_type": "google.storage.Bucket",
                "resource_id": bucket_name,
                "affected_asset": bucket_name,
                "issue": "Public GCS Bucket without Uniform Bucket-Level Access",
                "severity": Severity.CRITICAL,
                "file_path": f"gs://{bucket_name}",
                "recommendation": "Enable uniform bucket-level access and enforce public access prevention.",
                "auto_fix": f"gsutil uniformbucketlevelaccess set on gs://{bucket_name}",
                "category": FindingCategory.STORAGE.value,
                "file_type": "Bucket",
                "benchmark": "CIS 1.2",
            })
    
    # Rule 2: Check firewalls for open SSH (port 22)
    for firewall in resources.get("firewalls", []):
        firewall_name = firewall.get("name")
        if not firewall_name:
            warnings.append({
                "cloud": "gcp",
                "api": "compute.googleapis.com",
                "severity": "warning",
                "message": "Firewall name is missing, cannot apply rules."
            })
            continue
        direction = firewall.get("direction")
        
        if direction == "INGRESS":
            for allowed in firewall.get("allowed", []):
                if allowed.get("ip_protocol") == "tcp":
                    ports = allowed.get("ports", [])
                    if "22" in ports or "*" in ports or "0-65535" in ports:
                        source_ranges = firewall.get("source_ranges", [])
                        if "0.0.0.0/0" in source_ranges:
                            findings.append({
                                "resource_type": "compute.firewall",
                                "resource_id": firewall_name,
                                "affected_asset": firewall_name,
                                "issue": "SSH Port 22 Open to the Internet",
                                "severity": Severity.CRITICAL,
                                "file_path": f"gcp://firewall/{firewall_name}",
                                "recommendation": "Modify the firewall rule to allow SSH access only from trusted IP addresses.",
                                "auto_fix": f"gcloud compute firewall-rules update {firewall_name} --source-ranges <trusted-ip>",
                                "category": FindingCategory.NETWORK.value,
                                "file_type": "Firewall",
                                "benchmark": "CIS 3.1",
                            })
    
    # Rule 3: Check for compute instances without proper firewall rules
    for instance in resources.get("compute_instances", []):
        instance_name = instance.get("name")
        if not instance_name:
            warnings.append({
                "cloud": "gcp",
                "api": "compute.googleapis.com",
                "severity": "warning",
                "message": "Instance name is missing, cannot apply rules."
            })
            continue
        tags = instance.get("tags", [])
        
        # Check if instance has network tags that match firewall rules
        if not tags:
            findings.append({
                "resource_type": "compute.instance",
                "resource_id": instance_name,
                "affected_asset": instance_name,
                "issue": "Compute instance without network tags",
                "severity": Severity.INFO, # Changed to INFO
                "file_path": f"gcp://instance/{instance_name}",
                "recommendation": "Add network tags to the compute instance for better firewall rule management.",
                "auto_fix": f"gcloud compute instances add-tags {instance_name} --tags <tag-name>",
                "category": FindingCategory.NETWORK.value,
                "file_type": "Instance",
                "benchmark": "CIS 3.2",
            })
    
    # Rule 4: Check for overly permissive IAM bindings
    for binding in resources.get("iam_policies", []):
        role = binding.get("role")
        if not role:
            warnings.append({
                "cloud": "gcp",
                "api": "cloudresourcemanager.googleapis.com",
                "severity": "warning",
                "message": "IAM policy role is missing, cannot apply rules."
            })
            continue
        members = binding.get("members", [])
        
        # Check for allUsers or allAuthenticatedUsers
        if "allUsers" in members or "allAuthenticatedUsers" in members:
            if "roles/owner" in role or "roles/editor" in role:
                findings.append({
                    "resource_type": "iam.policy",
                    "resource_id": role,
                    "affected_asset": "Project",
                    "issue": "Overly permissive IAM binding detected",
                    "severity": Severity.HIGH,
                    "file_path": "gcp://iam",
                    "recommendation": "Remove public access from IAM bindings and use specific service accounts or users.",
                    "auto_fix": f"gcloud projects remove-iam-policy-binding <project-id> --member=allUsers --role={role}",
                    "category": FindingCategory.IAM.value,
                    "file_type": "IAM",
                    "benchmark": "CIS 1.1",
                })
    # Rule 5: Service Account Keys detected
    for key in resources.get("service_account_keys", []):
        key_name = key.get("name")
        sa_email = key.get("service_account_email")

        if not key_name or not sa_email:
            continue

        findings.append({
            "resource_type": "gcp_service_account_key",
            "resource_id": key_name,
            "affected_asset": sa_email,
            "issue": "Service Account Key Detected",
            "severity": Severity.HIGH,
            "file_path": f"//iam.googleapis.com/{key_name}",
            "recommendation": "Rotate or delete unused service account keys and prefer workload identity.",
            "auto_fix": f"gcloud iam service-accounts keys delete {key_name} --iam-account={sa_email}",
            "category": FindingCategory.IAM.value,
            "file_type": "IAM Key",
            "benchmark": "CIS 1.3",
        })
                
    
    return findings
