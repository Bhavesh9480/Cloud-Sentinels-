"""AWS security rules engine."""

from typing import List, Dict, Any
from app.utils.enums import Severity, FindingCategory


def apply_aws_rules(resources: Dict[str, Any], warnings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Apply security rules to AWS resources.
    Returns list of findings.
    """
    findings = []
    
    # Rule 1: Check for public S3 buckets
    for bucket in resources.get("s3_buckets", []):
        bucket_name = bucket.get("name")
        if not bucket_name:
            warnings.append({
                "cloud": "aws",
                "api": "s3:ListBuckets",
                "severity": "warning",
                "message": "S3 bucket name is missing, cannot apply rules."
            })
            continue
        pab = bucket.get("public_access_block")
        
        if pab is None or not pab.get("BlockPublicAcls", False):
            findings.append({
                "resource_type": "AWS::S3::Bucket",
                "resource_id": bucket_name,
                "affected_asset": bucket_name,
                "issue": "Public S3 Bucket with Write Access",
                "severity": Severity.CRITICAL,
                "file_path": f"s3://{bucket_name}",
                "recommendation": "Update the S3 bucket policy to restrict public write access.",
                "auto_fix": f"aws s3api put-public-access-block --bucket {bucket_name} --public-access-block-configuration \"BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true\"",
                "category": FindingCategory.STORAGE.value,
                "file_type": "Bucket",
                "benchmark": "CIS 1.2",
            })
    
    # Rule 2: Check security groups for open SSH (port 22)
    for sg in resources.get("security_groups", []):
        group_id = sg.get("group_id")
        if not group_id:
            warnings.append({
                "cloud": "aws",
                "api": "ec2:DescribeSecurityGroups",
                "severity": "warning",
                "message": "Security group ID is missing, cannot apply rules."
            })
            continue
        for perm in sg.get("ip_permissions", []):
            if perm.get("FromPort") == 22 and perm.get("IpProtocol") == "tcp":
                for ip_range in perm.get("IpRanges", []):
                    cidr = ip_range.get("CidrIp", "")
                    if cidr == "0.0.0.0/0":
                        findings.append({
                            "resource_type": "AWS::EC2::SecurityGroup",
                            "resource_id": group_id,
                            "affected_asset": sg.get("group_name", group_id),
                            "issue": "SSH Port 22 Open to the World",
                            "severity": Severity.CRITICAL,
                            "file_path": f"sg://{group_id}",
                            "recommendation": "Modify the security group inbound rules to allow SSH access only from trusted IP addresses.",
                            "auto_fix": f"aws ec2 revoke-security-group-ingress --group-id {group_id} --protocol tcp --port 22 --cidr 0.0.0.0/0",
                            "category": FindingCategory.NETWORK.value,
                            "file_type": "SecurityGroup",
                            "benchmark": "CIS 4.1",
                        })
    
    # Rule 3: Check for IAM users with no policies
    for user in resources.get("iam_details", {}).get("users", []):
        user_name = user.get("user_name")
        if not user_name:
            warnings.append({
                "cloud": "aws",
                "api": "iam:GetAccountAuthorizationDetails",
                "severity": "warning",
                "message": "IAM user name is missing, cannot apply rules."
            })
            continue
    
        attached_policies = user.get("attached_policies", [])
        inline_policies = user.get("inline_policies", [])
    
        if not attached_policies and not inline_policies:
            findings.append({
                "resource_type": "AWS::IAM::User",
                "resource_id": user_name,
                "affected_asset": user_name,
                "issue": "IAM user with no policies attached",
                "severity": Severity.MEDIUM,
                "file_path": f"iam://{user_name}",
                "recommendation": "Attach a policy to the IAM user or remove the user if it is not needed.",
                "auto_fix": f"aws iam delete-user --user-name {user_name}",
                "category": FindingCategory.IAM.value,
                "file_type": "IAM",
                "benchmark": "CIS 1.15",
            })
    
    # Rule 4: Check for EC2 instances without proper security groups
    for instance in resources.get("ec2_instances", []):
        instance_id = instance.get("instance_id")
        if not instance_id:
            warnings.append({
                "cloud": "aws",
                "api": "ec2:DescribeInstances",
                "severity": "warning",
                "message": "EC2 instance ID is missing, cannot apply rules."
            })
            continue
        security_groups = instance.get("security_groups", [])
        
        if not security_groups:
            findings.append({
                "resource_type": "AWS::EC2::Instance",
                "resource_id": instance_id,
                "affected_asset": instance_id,
                "issue": "EC2 instance without security group",
                "severity": Severity.MEDIUM,
                "file_path": f"ec2://{instance_id}",
                "recommendation": "Attach a security group with appropriate rules to the EC2 instance.",
                "auto_fix": f"aws ec2 modify-instance-attribute --instance-id {instance_id} --groups <security-group-id>",
                "category": FindingCategory.NETWORK.value,
                "file_type": "Instance",
                "benchmark": "CIS 4.2",
            })
    
    return findings
