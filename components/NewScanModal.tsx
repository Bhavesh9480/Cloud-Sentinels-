
import React, { useState } from 'react';
import type { CloudProvider, Credentials } from '../types.ts';
import { AwsIcon, AzureIcon, GcpIcon } from './icons/CloudIcons.tsx';
import { KeyIcon, DocumentTextIcon } from './icons/FormIcons.tsx';
import { validateCredentials } from '../services/backendService.ts';
import { LoaderIcon } from './icons/StatusIcons.tsx';

interface NewScanModalProps {
  onScan: (cloud: CloudProvider, credentials: Credentials, scanId?: string) => void;
  onClose: () => void;
  isLoading: boolean;
}

const InputField: React.FC<{ name: string; label: string; type: string; icon: React.ReactNode; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; disabled: boolean }> = ({ name, label, type, icon, value, onChange, disabled }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
        <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
                {icon}
            </span>
            <input 
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="block w-full bg-[#1A1C2C] border border-gray-600 rounded-md shadow-sm py-2 pl-10 pr-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-accent focus:border-primary-accent disabled:opacity-50"
            />
        </div>
    </div>
);

const TextAreaField: React.FC<{ name: string; label: string; icon: React.ReactNode; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; disabled: boolean }> = ({ name, label, icon, value, onChange, disabled }) => (
     <div>
        <label htmlFor={name} className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
        <div className="relative">
             <span className="absolute top-2.5 left-0 flex items-center pl-3 text-text-secondary">
                {icon}
            </span>
            <textarea 
                id={name}
                name={name}
                rows={4}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="block w-full bg-[#1A1C2C] border border-gray-600 rounded-md shadow-sm py-2 pl-10 pr-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-accent focus:border-primary-accent font-mono text-xs disabled:opacity-50"
                placeholder='Paste your JSON key here...'
            />
        </div>
    </div>
);


const NewScanModal: React.FC<NewScanModalProps> = ({ onScan, onClose, isLoading }) => {
  const [selectedCloud, setSelectedCloud] = useState<CloudProvider | null>(null);
  const [credentials, setCredentials] = useState<Credentials>({
      aws: { accessKeyId: '', secretAccessKey: ''},
      azure: { tenantId: '', clientId: '', clientSecret: '', subscriptionId: '' },
      gcp: { projectId: '', serviceAccountKey: '' },
  });
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationSuccess, setValidationSuccess] = useState<boolean>(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      if (selectedCloud) {
          setCredentials(prev => ({
              ...prev,
              [selectedCloud]: {
                  ...prev[selectedCloud],
                  [name]: value,
              }
          }));
          // Clear validation messages when user types
          setValidationError(null);
          setValidationSuccess(false);
      }
  };

  const providers = [
    { id: 'aws' as CloudProvider, name: 'AWS', icon: <AwsIcon className="w-10 h-10" /> },
    { id: 'azure' as CloudProvider, name: 'Azure', icon: <AzureIcon className="w-10 h-10" /> },
    { id: 'gcp' as CloudProvider, name: 'GCP', icon: <GcpIcon className="w-10 h-10" /> },
  ];
  
  const handleScan = async () => {
      if (!selectedCloud) return;
      
      // Check if required fields are filled
      const cloudCreds = credentials[selectedCloud];
      let hasAllFields = false;
      
      if (selectedCloud === 'aws') {
          hasAllFields = !!(cloudCreds.accessKeyId && cloudCreds.secretAccessKey);
      } else if (selectedCloud === 'azure') {
          hasAllFields = !!(cloudCreds.tenantId && cloudCreds.clientId && cloudCreds.clientSecret && cloudCreds.subscriptionId);
      } else if (selectedCloud === 'gcp') {
          hasAllFields = !!(cloudCreds.projectId && cloudCreds.serviceAccountKey);
      }
      
      if (!hasAllFields) {
          setValidationError('Please fill in all required credential fields.');
          return;
      }
      
      // Validate credentials with backend
      setIsValidating(true);
      setValidationError(null);
      setValidationSuccess(false);
      
      try {
          const validation = await validateCredentials(selectedCloud, credentials);
          
          if (!validation.valid) {
              setValidationError(validation.message);
              setValidationSuccess(false);
              setIsValidating(false);
              return;
          }
          
          // Credentials are valid and scan has started
          setValidationSuccess(true);
          setValidationError(null);
          
          // Small delay to show success message, then proceed
          setTimeout(() => {
              setIsValidating(false);
              // Close modal and proceed with scan
              // Pass the scan_id so DashboardApp knows scan already started
              onScan(selectedCloud, credentials, validation.scanId);
          }, 1000);
      } catch (err: any) {
          setValidationError(err.message || 'Failed to validate credentials. Please check your connection.');
          setValidationSuccess(false);
          setIsValidating(false);
      }
  };
  
  const isButtonDisabled = !selectedCloud || isLoading || isValidating;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
      <div className="bg-card-bg border border-gray-700/50 rounded-lg shadow-2xl w-full max-w-2xl p-8 transition-all duration-300" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-text-primary">Start a New Scan</h2>
            <button onClick={onClose} className="text-text-secondary hover:text-white text-2xl font-bold">&times;</button>
        </div>
        
        <p className="text-text-secondary mb-6">Step 1: Choose a cloud provider to begin the security assessment.</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {providers.map((provider) => (
            <button
              key={provider.id}
              onClick={() => { setSelectedCloud(provider.id); }}
              disabled={isLoading}
              className={`group flex flex-col items-center justify-center gap-4 p-6 bg-[#1A1C2C] hover:bg-primary-accent/10 text-white rounded-lg transition-all duration-300 border disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedCloud === provider.id ? 'border-primary-accent ring-2 ring-primary-accent/50 shadow-[0_0_15px_rgba(138,96,255,0.4)]' : 'border-gray-700 hover:border-primary-accent'
              }`}
            >
              {provider.icon}
              <span className={`text-lg font-semibold transition-colors ${selectedCloud === provider.id ? 'text-primary-accent' : 'group-hover:text-primary-accent'}`}>{provider.name}</span>
            </button>
          ))}
        </div>
        
        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${selectedCloud ? 'max-h-[500px] mt-8 opacity-100' : 'max-h-0 mt-0 opacity-0'}`}>
            <p className="text-text-secondary mb-4">Step 2: Provide credentials for the selected provider.</p>
            <div className="space-y-4 bg-dark-bg p-4 rounded-md border border-gray-700/50">
                {selectedCloud === 'aws' && (
                    <>
                        <InputField name="accessKeyId" label="Access Key ID" type="text" icon={<KeyIcon className="w-5 h-5" />} value={credentials.aws.accessKeyId} onChange={handleInputChange} disabled={isButtonDisabled} />
                        <InputField name="secretAccessKey" label="Secret Access Key" type="password" icon={<KeyIcon className="w-5 h-5" />} value={credentials.aws.secretAccessKey} onChange={handleInputChange} disabled={isButtonDisabled} />
                    </>
                )}
                {selectedCloud === 'azure' && (
                    <>
                        <InputField name="tenantId" label="Tenant ID" type="text" icon={<KeyIcon className="w-5 h-5" />} value={credentials.azure.tenantId} onChange={handleInputChange} disabled={isButtonDisabled} />
                        <InputField name="clientId" label="Client ID (App Registration)" type="text" icon={<KeyIcon className="w-5 h-5" />} value={credentials.azure.clientId} onChange={handleInputChange} disabled={isButtonDisabled} />
                        <InputField name="clientSecret" label="Client Secret" type="password" icon={<KeyIcon className="w-5 h-5" />} value={credentials.azure.clientSecret} onChange={handleInputChange} disabled={isButtonDisabled} />
                        <InputField name="subscriptionId" label="Subscription ID" type="text" icon={<KeyIcon className="w-5 h-5" />} value={credentials.azure.subscriptionId} onChange={handleInputChange} disabled={isButtonDisabled} />
                    </>
                )}
                 {selectedCloud === 'gcp' && (
                    <>
                        <InputField name="projectId" label="Project ID" type="text" icon={<KeyIcon className="w-5 h-5" />} value={credentials.gcp.projectId} onChange={handleInputChange} disabled={isButtonDisabled} />
                        <TextAreaField name="serviceAccountKey" label="Service Account JSON Key" icon={<DocumentTextIcon className="w-5 h-5" />} value={credentials.gcp.serviceAccountKey} onChange={handleInputChange} disabled={isButtonDisabled} />
                    </>
                )}
            </div>
            
            {/* Validation Status Messages */}
            {isValidating && (
                <div className="mt-4 p-3 bg-blue-900/20 border border-blue-500/50 rounded-md flex items-center gap-2">
                    <LoaderIcon className="w-5 h-5 text-blue-400 animate-spin" />
                    <span className="text-blue-300 text-sm">Validating credentials with cloud provider...</span>
                </div>
            )}
            
            {validationError && (
                <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 rounded-md">
                    <div className="flex items-start gap-2">
                        <span className="text-red-400 text-lg">⚠</span>
                        <div className="flex-1">
                            <p className="text-red-300 font-semibold text-sm mb-1">Credential Validation Failed</p>
                            <p className="text-red-200 text-xs">{validationError}</p>
                        </div>
                    </div>
                </div>
            )}
            
            {validationSuccess && !isValidating && (
                <div className="mt-4 p-3 bg-green-900/20 border border-green-500/50 rounded-md flex items-center gap-2">
                    <span className="text-green-400 text-lg">✓</span>
                    <span className="text-green-300 text-sm">Credentials validated successfully. Starting scan...</span>
                </div>
            )}
        </div>

        <div className="mt-8">
            <button 
                onClick={handleScan}
                disabled={isButtonDisabled}
                className="w-full group relative inline-flex items-center justify-center px-5 py-3 font-semibold text-white bg-primary-accent rounded-md shadow-lg transition-all duration-300 ease-in-out hover:bg-opacity-90 focus:outline-none focus:ring-4 focus:ring-primary-accent/50 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
                {isValidating ? (
                    <>
                        <LoaderIcon className="w-5 h-5 mr-2 animate-spin" />
                        Validating...
                    </>
                ) : isLoading ? (
                    'Scanning...'
                ) : (
                    'Connect & Scan'
                )}
            </button>
        </div>

      </div>
    </div>
  );
};

export default NewScanModal;