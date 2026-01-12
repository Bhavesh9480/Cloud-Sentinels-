"""Azure resource discovery with multi-API pattern."""

from azure.identity import ClientSecretCredential
from azure.mgmt.compute import ComputeManagementClient
from azure.mgmt.network import NetworkManagementClient
from azure.mgmt.storage import StorageManagementClient
from azure.mgmt.authorization import AuthorizationManagementClient
from azure.mgmt.resource import ResourceManagementClient
from typing import Dict, List, Any
from app.utils.enums import CloudProvider
from app.utils.helpers import safe_call


def discover_azure_resources(
    tenant_id: str,
    client_id: str,
    client_secret: str,
    subscription_id: str,
    warnings: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Discover Azure resources using multiple APIs.
    Uses safe_call pattern to continue even if some APIs fail.
    """
    resources = {
        "subscriptions": [],
        "virtual_machines": [],
        "network_security_groups": [],
        "storage_accounts": [],
        "role_assignments": [],
    }
    
    credential = ClientSecretCredential(
        tenant_id=tenant_id,
        client_id=client_id,
        client_secret=client_secret,
    )
    
    # 1. Subscriptions - Microsoft.Resources/subscriptions/read
    def fetch_subscriptions():
        resource_client = ResourceManagementClient(credential, subscription_id)
        subscription_details = resource_client.subscriptions.get(subscription_id)
        return {
            "id": subscription_details.id,
            "subscription_id": subscription_details.subscription_id,
            "display_name": subscription_details.display_name,
            "state": subscription_details.state.value if subscription_details.state else None,
            "subscription_policies": subscription_details.subscription_policies.as_dict() if subscription_details.subscription_policies else None,
        }

    result = safe_call(
        fetch_subscriptions,
        "Microsoft.Resources/subscriptions/read",
        CloudProvider.AZURE,
        warnings,
    )
    if result:
        resources["subscriptions"] = result

    # 2. Virtual Machines - Microsoft.Compute/virtualMachines/read
    def fetch_virtual_machines():
        compute_client = ComputeManagementClient(credential, subscription_id)
        vms = []
        for vm in compute_client.virtual_machines.list_all():
            vms.append({
                "id": vm.id,
                "name": vm.name,
                "location": vm.location,
                "vm_size": vm.hardware_profile.vm_size if vm.hardware_profile else None,
                "os_type": vm.storage_profile.os_disk.os_type.value if vm.storage_profile and vm.storage_profile.os_disk else None,
                "tags": vm.tags or {},
            })
        return vms
    
    result = safe_call(
        fetch_virtual_machines,
        "Microsoft.Compute/virtualMachines/read",
        CloudProvider.AZURE,
        warnings,
    )
    if result:
        resources["virtual_machines"] = result
    
    # 3. Network Security Groups - Microsoft.Network/networkSecurityGroups/read
    def fetch_network_security_groups():
        network_client = NetworkManagementClient(credential, subscription_id)
        nsgs = []
        for nsg in network_client.network_security_groups.list_all():
            nsgs.append({
                "id": nsg.id,
                "name": nsg.name,
                "location": nsg.location,
                "security_rules": [
                    {
                        "name": rule.name,
                        "priority": rule.priority,
                        "direction": rule.direction.value,
                        "access": rule.access.value,
                        "protocol": rule.protocol,
                        "source_address_prefix": rule.source_address_prefix,
                        "destination_port_range": rule.destination_port_range,
                    }
                    for rule in (nsg.security_rules or [])
                ],
            })
        return nsgs
    
    result = safe_call(
        fetch_network_security_groups,
        "Microsoft.Network/networkSecurityGroups/read",
        CloudProvider.AZURE,
        warnings,
    )
    if result:
        resources["network_security_groups"] = result
    
    # 4. Storage Accounts - Microsoft.Storage/storageAccounts/read
    def fetch_storage_accounts():
        storage_client = StorageManagementClient(credential, subscription_id)
        accounts = []
        for account in storage_client.storage_accounts.list():
            accounts.append({
                "id": account.id,
                "name": account.name,
                "location": account.location,
                "kind": account.kind.value if account.kind else None,
                "access_tier": account.access_tier.value if account.access_tier else None,
                "allow_blob_public_access": account.allow_blob_public_access,
                "tags": account.tags or {},
            })
        return accounts
    
    result = safe_call(
        fetch_storage_accounts,
        "Microsoft.Storage/storageAccounts/read",
        CloudProvider.AZURE,
        warnings,
    )
    if result:
        resources["storage_accounts"] = result
    
    # 5. Role Assignments - Microsoft.Authorization/roleAssignments/read
    def fetch_role_assignments():
        auth_client = AuthorizationManagementClient(credential, subscription_id)
        assignments = []
        for assignment in auth_client.role_assignments.list_for_subscription():
            assignments.append({
                "id": assignment.id,
                "name": assignment.name,
                "principal_id": assignment.principal_id,
                "role_definition_id": assignment.role_definition_id,
                "scope": assignment.scope,
            })
        return assignments
    
    result = safe_call(
        fetch_role_assignments,
        "Microsoft.Authorization/roleAssignments/read",
        CloudProvider.AZURE,
        warnings,
    )
    if result:
        resources["role_assignments"] = result
    
    return resources
