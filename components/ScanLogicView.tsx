
import React from 'react';
import * as ScanLogicIcons from './icons/ScanLogicIcons.tsx';

interface LogicStepProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    children?: React.ReactNode;
}

const LogicStep: React.FC<LogicStepProps> = ({ icon, title, description, children }) => (
    <li className="flex gap-6">
        <div className="flex flex-col items-center">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-sky-900/50 border border-sky-500/30 flex items-center justify-center text-sky-400">
                {icon}
            </div>
            <div className="w-px h-full bg-gray-700/50"></div>
        </div>
        <div className="pb-10 w-full transition-colors duration-300 hover:bg-gray-900/30 rounded-lg p-4 -m-4">
            <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
            <p className="mt-1 text-gray-400">{description}</p>
            {children && <div className="mt-4">{children}</div>}
        </div>
    </li>
);

const ApiList: React.FC<{ title: string; apis: string[] }> = ({ title, apis }) => (
    <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4 mt-2">
        <h4 className="font-semibold text-gray-300">{title}</h4>
        <ul className="mt-2 list-disc list-inside text-gray-400 text-sm space-y-1">
            {apis.map(api => <li key={api}>{api}</li>)}
        </ul>
    </div>
);

const ScanLogicView: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-200">End-to-End Scan Process</h2>
                <p className="text-gray-400 mt-2 max-w-3xl">
                    This document outlines the complete methodology used by Cloud Sentinels to analyze your cloud environment securely and efficiently, from initial connection to final reporting.
                </p>
            </div>

            <ul className="-mb-10">
                <LogicStep icon={<ScanLogicIcons.InitializationIcon />} title="1. Scan Initialization" description="The process begins only after explicit user action, accepting customer-owned, least-privilege credentials for a selected cloud provider." />
                <LogicStep icon={<ScanLogicIcons.ValidationIcon />} title="2. Credential Validation" description="Before scanning, the system validates the identity and access scope of the provided credentials to ensure they are valid and authorized for read-only discovery.">
                    <ApiList title="Key APIs Used for Verification" apis={["AWS: sts:GetCallerIdentity", "Azure: Azure AD OAuth token validation", "GCP: Cloud Resource Manager API (project verification)"]} />
                </LogicStep>
                <LogicStep icon={<ScanLogicIcons.DiscoveryIcon />} title="3. Resource Discovery (Metadata Only)" description="The engine collects cloud resource metadata using read-only APIs. It does not access application data or modify any configurations.">
                     <div className="space-y-3">
                        <ApiList title="AWS Discovery APIs" apis={["IAM List APIs", "EC2 & VPC Describe APIs", "S3 List APIs", "CloudTrail & Config Describe APIs"]} />
                        <ApiList title="Azure Discovery APIs" apis={["Azure Resource Manager (ARM)", "Microsoft Graph API", "Network & Storage Management APIs", "Defender for Cloud (read-only)"]} />
                        <ApiList title="GCP Discovery APIs" apis={["Cloud Asset Inventory API", "Cloud Resource Manager API", "IAM API", "Compute Engine & Cloud Storage APIs"]} />
                    </div>
                </LogicStep>
                <LogicStep icon={<ScanLogicIcons.NormalizationIcon />} title="4. Normalization" description="Cloud-specific resource data is converted into a unified internal structure, categorizing resources into IAM, Network, Storage, Logging, and Services." />
                <LogicStep icon={<ScanLogicIcons.EvaluationIcon />} title="5. Security Rule Evaluation" description="The normalized metadata is evaluated against a comprehensive set of security rules aligned with CIS Benchmarks, provider best practices, and known attack vectors.">
                    <ApiList title="Example Checks" apis={["Service account keys present", "Over-privileged IAM roles", "Public storage access", "Missing logging & monitoring", "Excessive network exposure (e.g., RDP/SSH to 0.0.0.0/0)"]} />
                </LogicStep>
                <LogicStep icon={<ScanLogicIcons.ClassificationIcon />} title="6. Severity Classification" description="Each finding is assigned a severity (Critical, High, Medium, Low) based on the 5-factor model: Exposure, Privilege Level, Data Sensitivity, Exploitability, and Blast Radius." />
                <LogicStep icon={<ScanLogicIcons.CalculationIcon />} title="7. Risk Score Calculation" description="An overall risk score is calculated for the environment using the formula: Risk Score = Severity Weight × Affected Resource Count." />
                <LogicStep icon={<ScanLogicIcons.MappingIcon />} title="8. Compliance Mapping" description="Findings are mapped to common compliance frameworks to help with auditing and reporting." >
                     <ApiList title="Supported Frameworks" apis={["CIS Benchmarks", "NIST", "PCI-DSS (where applicable)", "SOC 2"]} />
                </LogicStep>
                <LogicStep icon={<ScanLogicIcons.PresentationIcon />} title="9. Result Presentation" description="Scan results are displayed immediately in the dashboard, grouped by severity with actionable remediation guidance. Credentials are never stored, and no data is shared externally." />
            </ul>
        </div>
    );
};

export default ScanLogicView;