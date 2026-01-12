"""Azure security rules engine."""

from typing import List, Dict, Any
from app.utils.enums import Severity, FindingCategory


def apply_azure_rules(resources: Dict[str, Any], warnings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Apply security rules to Azure resources.
    Returns list of findings.
    """
    findings = []
    
    # Rule 1: Check for public storage accounts
    for account in resources.get("storage_accounts", []):
        account_name = account.get("name")
        if not account_name:
            warnings.append({
                "cloud": "azure",
                "api": "Microsoft.Storage/storageAccounts",
                "severity": "warning",
                "message": "Storage account name is missing, cannot apply rules."
            })
            continue
        allow_public = account.get("allow_blob_public_access")
        
        if allow_public is True:
            findings.append({
                "resource_type": "Microsoft.Storage/storageAccounts",
                "resource_id": account_name,
                "affected_asset": account_name,
                "issue": "Public Azure Storage Account with Blob Public Access Enabled",
                "severity": Severity.CRITICAL,
                "file_path": f"azure://{account_name}",
                "recommendation": "Disable blob public access on the storage account to prevent unauthorized access.",
                "auto_fix": f"az storage account update --name {account_name} --resource-group <resource-group> --allow-blob-public-access false",
                "category": FindingCategory.STORAGE.value,
                "file_type": "StorageAccount",
                "benchmark": "CIS 3.1",
            })
    
    # Rule 2: Check Network Security Groups for open SSH (port 22)
    for nsg in resources.get("network_security_groups", []):
        nsg_name = nsg.get("name")
        if not nsg_name:
            warnings.append({
                "cloud": "azure",
                "api": "Microsoft.Network/networkSecurityGroups",
                "severity": "warning",
                "message": "NSG name is missing, cannot apply rules."
            })
            continue
        for rule in nsg.get("security_rules", []):
            if (rule.get("direction") == "Inbound" and
                rule.get("access") == "Allow" and
                rule.get("protocol") in ["Tcp", "*"] and
                rule.get("destination_port_range") in ["22", "*"] and
                rule.get("source_address_prefix") in ["*", "Internet", "0.0.0.0/0"]):
                
                findings.append({
                    "resource_type": "Microsoft.Network/networkSecurityGroups",
                    "resource_id": nsg_name,
                    "affected_asset": nsg_name,
                    "issue": "SSH Port 22 Open to the Internet",
                    "severity": Severity.CRITICAL,
                    "file_path": f"nsg://{nsg_name}",
                    "recommendation": "Modify the NSG rule to allow SSH access only from trusted IP addresses.",
                    "auto_fix": f"az network nsg rule update --nsg-name {nsg_name} --resource-group <resource-group> --name {rule.get('name')} --source-address-prefixes <trusted-ip>",
                    "category": FindingCategory.NETWORK.value,
                    "file_type": "NSG",
                    "benchmark": "CIS 6.1",
                })
    
    # Rule 3: Check for VMs without network security groups
    for vm in resources.get("virtual_machines", []):
        vm_name = vm.get("name")
        if not vm_name:
            warnings.append({
                "cloud": "azure",
                "api": "Microsoft.Compute/virtualMachines",
                "severity": "warning",
                "message": "VM name is missing, cannot apply rules."
            })
            continue
        # Note: We'd need to check network interfaces to see if NSG is attached
        # This is a simplified check
        findings.append({
            "resource_type": "Microsoft.Compute/virtualMachines",
            "resource_id": vm_name,
            "affected_asset": vm_name,
            "issue": "Virtual Machine security configuration review needed",
            "severity": Severity.INFO, # Changed to INFO
            "file_path": f"vm://{vm_name}",
            "recommendation": "Ensure the virtual machine has appropriate network security group rules configured.",
            "auto_fix": f"az vm update --name {vm_name} --resource-group <resource-group>",
            "category": FindingCategory.NETWORK.value,
            "file_type": "VirtualMachine",
            "benchmark": "CIS 6.2",
        })
    
    # Rule 4: Check for excessive role assignments
    role_assignments = resources.get("role_assignments", [])
    if len(role_assignments) > 100:
        findings.append({
            "resource_type": "Microsoft.Authorization/roleAssignments",
            "resource_id": "subscription-level",
            "affected_asset": "Subscription",
            "issue": "Excessive role assignments detected",
            "severity": Severity.MEDIUM,
            "file_path": "azure://subscription",
            "recommendation": "Review and consolidate role assignments to follow principle of least privilege.",
            "auto_fix": "Review role assignments in Azure Portal and remove unnecessary ones",
            "category": FindingCategory.IAM.value,
            "file_type": "RoleAssignment",
            "benchmark": "CIS 1.1",
        })
    
    return findings
