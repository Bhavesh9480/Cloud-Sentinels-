"""AWS resource discovery with multi-API pattern."""

import boto3
from botocore.exceptions import ClientError
from typing import Dict, List, Any

from app.utils.enums import CloudProvider
from app.utils.helpers import safe_call


def discover_aws_resources(
    access_key_id: str,
    secret_access_key: str,
    warnings: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Discover AWS resources using multiple APIs.
    Uses safe_call pattern to continue even if some APIs fail.
    """
    resources = {
        "caller_identity": {},
        "ec2_instances": [],
        "security_groups": [],
        "s3_buckets": [],
        "iam_details": {},
        "access_keys": [],
    }

    # Create boto3 clients
    def get_sts_client():
        return boto3.client(
            'sts',
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
        )

    def get_ec2_client():
        return boto3.client(
            'ec2',
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
        )

    def get_s3_client():
        return boto3.client(
            's3',
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
        )

    def get_iam_client():
        return boto3.client(
            'iam',
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
        )

    # 0. STS Caller Identity - sts:GetCallerIdentity
    def fetch_caller_identity():
        sts = get_sts_client()
        return sts.get_caller_identity()

    result = safe_call(
        fetch_caller_identity,
        "sts:GetCallerIdentity",
        CloudProvider.AWS,
        warnings,
    )
    if result:
        resources["caller_identity"] = {
            "UserId": result.get("UserId"),
            "Account": result.get("Account"),
            "Arn": result.get("Arn"),
        }


    # 1. EC2 Instances - ec2:DescribeInstances
    def fetch_ec2_instances():
        ec2 = get_ec2_client()
        response = ec2.describe_instances()
        instances = []
        for reservation in response.get('Reservations', []):
            for instance in reservation.get('Instances', []):
                instances.append({
                    "instance_id": instance.get('InstanceId'),
                    "instance_type": instance.get('InstanceType'),
                    "state": instance.get('State', {}).get('Name'),
                    "vpc_id": instance.get('VpcId'),
                    "subnet_id": instance.get('SubnetId'),
                    "security_groups": [sg.get('GroupId') for sg in instance.get('SecurityGroups', [])],
                    "tags": {tag.get('Key'): tag.get('Value') for tag in instance.get('Tags', [])},
                })
        return instances

    result = safe_call(
        fetch_ec2_instances,
        "ec2:DescribeInstances",
        CloudProvider.AWS,
        warnings,
    )
    if result:
        resources["ec2_instances"] = result

    # 2. Security Groups - ec2:DescribeSecurityGroups
    def fetch_security_groups():
        ec2 = get_ec2_client()
        response = ec2.describe_security_groups()
        sgs = []
        for sg in response.get('SecurityGroups', []):
            sgs.append({
                "group_id": sg.get('GroupId'),
                "group_name": sg.get('GroupName'),
                "vpc_id": sg.get('VpcId'),
                "description": sg.get('Description'),
                "ip_permissions": sg.get('IpPermissions', []),
                "ip_permissions_egress": sg.get('IpPermissionsEgress', []),
            })
        return sgs

    result = safe_call(
        fetch_security_groups,
        "ec2:DescribeSecurityGroups",
        CloudProvider.AWS,
        warnings,
    )
    if result:
        resources["security_groups"] = result

    # 3. S3 Buckets - s3:ListBuckets, s3:GetPublicAccessBlock
    def fetch_s3_buckets():
        s3 = get_s3_client()
        buckets_response = s3.list_buckets()
        buckets = []
        for bucket in buckets_response.get('Buckets', []):
            bucket_name = bucket.get('Name')
            bucket_info = {
                "name": bucket_name,
                "creation_date": bucket.get('CreationDate').isoformat() if bucket.get('CreationDate') else None,
            }

            # Try to get public access block configuration
            try:
                pab_response = s3.get_public_access_block(Bucket=bucket_name)
                bucket_info["public_access_block"] = pab_response.get('PublicAccessBlockConfiguration', {})
            except ClientError:
                # Public access block might not be configured
                bucket_info["public_access_block"] = None

            # Try to get bucket policy
            try:
                policy_response = s3.get_bucket_policy(Bucket=bucket_name)
                bucket_info["policy"] = policy_response.get('Policy')
            except ClientError:
                bucket_info["policy"] = None

            buckets.append(bucket_info)
        return buckets

    result = safe_call(
        fetch_s3_buckets,
        "s3:ListBuckets",
        CloudProvider.AWS,
        warnings,
    )
    if result:
        resources["s3_buckets"] = result

    # 4. IAM Details - iam:GetAccountAuthorizationDetails
    def fetch_iam_details():
        iam = get_iam_client()
        paginator = iam.get_paginator('get_account_authorization_details')

        users = []
        roles = []
        policies = []

        for page in paginator.paginate(Filter=['User']):
            for user_detail in page.get('UserDetailList', []):
                users.append({
                    "user_name": user_detail.get('UserName'),
                    "user_id": user_detail.get('UserId'),
                    "arn": user_detail.get('Arn'),
                    "create_date": user_detail.get('CreateDate').isoformat() if user_detail.get('CreateDate') else None,
                    "attached_policies": [p['PolicyName'] for p in user_detail.get('AttachedManagedPolicies', [])],
                    "inline_policies": user_detail.get('UserPolicyList', []),
                })

        for page in paginator.paginate(Filter=['Role']):
            for role_detail in page.get('RoleDetailList', []):
                roles.append({
                    "role_name": role_detail.get('RoleName'),
                    "role_id": role_detail.get('RoleId'),
                    "arn": role_detail.get('Arn'),
                    "create_date": role_detail.get('CreateDate').isoformat() if role_detail.get('CreateDate') else None,
                    "attached_policies": [p['PolicyName'] for p in role_detail.get('AttachedManagedPolicies', [])],
                    "inline_policies": role_detail.get('RolePolicyList', []),
                })

        for page in paginator.paginate(Filter=['LocalManagedPolicy']):
            for policy_detail in page.get('Policies', []):
                policies.append({
                    "policy_name": policy_detail.get('PolicyName'),
                    "policy_id": policy_detail.get('PolicyId'),
                    "arn": policy_detail.get('Arn'),
                    "attachment_count": policy_detail.get('AttachmentCount'),
                    "is_attachable": policy_detail.get('IsAttachable'),
                    "description": policy_detail.get('Description'),
                    "create_date": policy_detail.get('CreateDate').isoformat() if policy_detail.get('CreateDate') else None,
                    "update_date": policy_detail.get('UpdateDate').isoformat() if policy_detail.get('UpdateDate') else None,
                })

        return {"users": users, "roles": roles, "policies": policies}

    result = safe_call(
        fetch_iam_details,
        "iam:GetAccountAuthorizationDetails",
        CloudProvider.AWS,
        warnings,
    )
    if result:
        resources["iam_details"] = result

    # 5. IAM Access Keys - iam:ListAccessKeys
    def fetch_access_keys():
        iam = get_iam_client()
        paginator = iam.get_paginator('list_users')
        keys = []
        for page in paginator.paginate():
            for user in page['Users']:
                username = user['UserName']
                key_paginator = iam.get_paginator('list_access_keys')
                for key_page in key_paginator.paginate(UserName=username):
                    for key_detail in key_page['AccessKeyMetadata']:
                        keys.append({
                            "user_name": username,
                            "access_key_id": key_detail['AccessKeyId'],
                            "status": key_detail['Status'],
                            "create_date": key_detail['CreateDate'].isoformat() if key_detail.get('CreateDate') else None,
                        })
        return keys

    result = safe_call(
        fetch_access_keys,
        "iam:ListAccessKeys",
        CloudProvider.AWS,
        warnings,
    )
    if result:
        resources["access_keys"] = result

    return resources
