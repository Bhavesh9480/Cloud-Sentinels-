"""Azure credential validator."""
from azure.core.exceptions import ClientAuthenticationError
from azure.identity import ClientSecretCredential
from azure.mgmt.resource import ResourceManagementClient
from typing import Dict, Any


def validate_azure_credentials(
    tenant_id: str,
    client_id: str,
    client_secret: str,
    subscription_id: str,
) -> Dict[str, Any]:
    """
    Validate Azure credentials using Resource Management Client.
    Returns dict with 'valid' bool and subscription info if valid.
    """
    try:
        credential = ClientSecretCredential(
            tenant_id=tenant_id,
            client_id=client_id,
            client_secret=client_secret,
        )
        
        # Try to get subscription details
        resource_client = ResourceManagementClient(
            credential=credential,
            subscription_id=subscription_id,
        )
        
        subscription = resource_client.subscriptions.get(subscription_id)
        
        return {
            "valid": True,
            "subscription_id": subscription.subscription_id,
            "display_name": subscription.display_name,
            "message": "Azure credentials are valid"
        }
    except ClientAuthenticationError:
        return {
            "valid": False,
            "message": "Azure credential validation failed: The client ID, tenant ID, or client secret is incorrect."
        }
    except Exception:
        return {
            "valid": False,
            "message": "Azure credentials are valid, but they lack the necessary permissions. Please grant the 'Reader' role to the service principal for the specified subscription."
        }
