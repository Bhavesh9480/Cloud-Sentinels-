"""GCP resource discovery with multi-API pattern."""

import json
from google.auth import load_credentials_from_dict
from google.cloud import compute
from google.cloud import storage
from google.cloud import resourcemanager_v3 as resourcemanager
import google.cloud.iam
from google.cloud.iam_admin_v1 import IAMClient, ListServiceAccountsRequest, ListServiceAccountKeysRequest
from typing import Dict, List, Any
from app.utils.enums import CloudProvider
from app.utils.helpers import safe_call


def discover_gcp_resources(
    project_id: str,
    service_account_key: str,
    warnings: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Discover GCP resources using multiple APIs.
    Uses safe_call pattern to continue even if some APIs fail.
    """
    resources = {
        "project_info": {},
        "compute_instances": [],
        "firewalls": [],
        "storage_buckets": [],
        "iam_policies": [],
        "service_accounts": [],
        "service_account_keys": [],
    }
    
    # Load credentials
    try:
        key_dict = json.loads(service_account_key)
        credentials, _ = load_credentials_from_dict(key_dict)
    except Exception:
        # If credentials fail, return empty resources
        return resources
    
    # 1. Project Info - cloudresourcemanager.projects.get
    def fetch_project_info():
        client = resourcemanager.ProjectsClient(credentials=credentials)
        project = client.get_project(request={"name": f"projects/{project_id}"})
        
        # Try to get project_number
        project_number_value = None
        if hasattr(project, 'project_number'):
            project_number_value = project.project_number
        elif hasattr(project, 'name') and 'projects/' in project.name:
            # If project_number not directly available, try parsing from name
            try:
                project_number_value = project.name.split('/')[-1]
            except Exception:
                pass # Fallback to None if parsing fails
        
        return {
            "project_number": project_number_value, # Use the robustly obtained value
            "display_name": project.display_name,
            "state": project.state.name,
            "create_time": project.create_time.isoformat() if project.create_time else None,
        }

    result = safe_call(
        fetch_project_info,
        "cloudresourcemanager.projects.get",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["project_info"] = result

    # 2. Compute Instances - compute.instances.list
    def fetch_compute_instances():
        compute_client = compute.InstancesClient(credentials=credentials)
        instances = []
        # Note: This is simplified - in production, you'd iterate through all zones
        # For now, we'll try to list from common zones
        common_zones = ["us-central1-a", "us-east1-b", "europe-west1-b"]
        for zone in common_zones:
            try:
                request = compute.ListInstancesRequest(
                    project=project_id,
                    zone=zone,
                )
                response = compute_client.list(request=request)
                for instance in response:
                    instances.append({
                        "id": str(instance.id) if instance.id else None,
                        "name": instance.name,
                        "zone": zone,
                        "machine_type": instance.machine_type.split("/")[-1] if instance.machine_type else None,
                        "status": instance.status.value if hasattr(instance.status, 'value') else str(instance.status),
                        "tags": list(instance.tags.items) if instance.tags and hasattr(instance.tags, 'items') else [],
                    })
            except Exception:
                continue
        return instances
    
    result = safe_call(
        fetch_compute_instances,
        "compute.instances.list",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["compute_instances"] = result
    
    # 3. Firewalls - compute.firewalls.list
    def fetch_firewalls():
        firewall_client = compute.FirewallsClient(credentials=credentials)
        firewalls = []
        request = compute.ListFirewallsRequest(project=project_id)
        response = firewall_client.list(request=request)
        for firewall in response:
            firewalls.append({
                "id": str(firewall.id) if firewall.id else None,
                "name": firewall.name,
                "direction": firewall.direction.value if hasattr(firewall.direction, 'value') else str(firewall.direction),
                "allowed": [
                    {
                        "ip_protocol": rule.ip_protocol,
                        "ports": list(rule.ports) if rule.ports else [],
                    }
                    for rule in (firewall.allowed or [])
                ],
                "source_ranges": list(firewall.source_ranges) if firewall.source_ranges else [],
                "target_tags": list(firewall.target_tags) if firewall.target_tags else [],
            })
        return firewalls
    
    result = safe_call(
        fetch_firewalls,
        "compute.firewalls.list",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["firewalls"] = result
    
    # 4. Storage Buckets - storage.buckets.list
    def fetch_storage_buckets():
        storage_client = storage.Client(project=project_id, credentials=credentials)
        buckets = []
        for bucket in storage_client.list_buckets():
            buckets.append({
                "name": bucket.name,
                "location": bucket.location,
                "storage_class": bucket.storage_class,
                "iam_configuration": {
                    "uniform_bucket_level_access": bucket.iam_configuration.uniform_bucket_level_access.enabled if bucket.iam_configuration.uniform_bucket_level_access else False,
                    "public_access_prevention": bucket.iam_configuration.public_access_prevention if bucket.iam_configuration.public_access_prevention else None,
                } if bucket.iam_configuration else {},
            })
        return buckets
    
    result = safe_call(
        fetch_storage_buckets,
        "storage.buckets.list",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["storage_buckets"] = result
    
    # 5. IAM Policy - cloudresourcemanager.projects.getIamPolicy
    def fetch_iam_policy():
        resource_client = resourcemanager.ProjectsClient(credentials=credentials)
        policy = resource_client.get_iam_policy(
            request={"resource": f"projects/{project_id}"}
        )
        bindings = []
        for binding in (policy.bindings or []):
            bindings.append({
                "role": binding.role,
                "members": list(binding.members),
            })
        return bindings
    
    result = safe_call(
        fetch_iam_policy,
        "cloudresourcemanager.projects.getIamPolicy",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["iam_policies"] = result

    # 6. Service Accounts - iam.serviceAccounts.list
    def fetch_service_accounts():
        client = IAMClient(credentials=credentials)
        request = ListServiceAccountsRequest(name=f"projects/{project_id}")
        accounts = []
        for account in client.list_service_accounts(request=request):
            accounts.append({
                "name": account.name,
                "project_id": account.project_id,
                "unique_id": account.unique_id,
                "email": account.email,
                "display_name": account.display_name,
                "disabled": account.disabled,
            })
        return accounts

    result = safe_call(
        fetch_service_accounts,
        "iam.serviceAccounts.list",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["service_accounts"] = result

    # 7. Service Account Keys - iam.serviceAccountKeys.list
    def fetch_service_account_keys():
        client = IAMClient(credentials=credentials)
        keys = []
        # We need to iterate through the service accounts discovered earlier
        for account in resources.get("service_accounts", []):
            try:
                request = ListServiceAccountKeysRequest(
                    name=account['name'],
                    key_types=[ListServiceAccountKeysRequest.KeyType.USER_MANAGED],
                )
                response = client.list_service_account_keys(request=request)
                for key in response.keys:
                    keys.append({
                        "name": key.name,
                        "service_account_email": account["email"],
                        "key_algorithm": key.key_algorithm.name,
                        "valid_after_time": key.valid_after_time.isoformat() if key.valid_after_time else None,
                        "valid_before_time": key.valid_before_time.isoformat() if key.valid_before_time else None,
                        "key_origin": key.key_origin.name,
                    })
            except Exception:
                continue # Ignore errors for individual service accounts
        return keys

    result = safe_call(
        fetch_service_account_keys,
        "iam.serviceAccountKeys.list",
        CloudProvider.GCP,
        warnings,
    )
    if result:
        resources["service_account_keys"] = result

    return resources
