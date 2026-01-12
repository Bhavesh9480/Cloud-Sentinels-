
import React from 'react';
import { useSettings } from '../contexts/SettingsContext.tsx';

const SettingsSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-card-bg border border-gray-700/50 rounded-lg p-6 max-w-3xl transition-all duration-300 hover:-translate-y-1">
        <h3 className="text-lg font-semibold text-text-primary mb-4 border-b border-gray-700 pb-3">{title}</h3>
        <div className="space-y-4">{children}</div>
    </div>
);

const SettingRow: React.FC<{ title: string, description: string, children: React.ReactNode }> = ({ title, description, children }) => (
     <div className="flex items-center justify-between">
        <div>
            <p className="font-medium text-text-primary">{title}</p>
            <p className="text-sm text-text-secondary mt-1">{description}</p>
        </div>
        <div>{children}</div>
    </div>
);

const Switch: React.FC<{ checked: boolean, onChange: (checked: boolean) => void }> = ({ checked, onChange }) => (
    <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
        <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-accent/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-accent"></div>
    </label>
);

const RadioButtonGroup: React.FC<{ name: string, options: {value: string, label: string}[], selectedValue: string, onChange: (value: string) => void }> = ({ name, options, selectedValue, onChange }) => (
    <div className="flex items-center gap-2 bg-[#24273A] border border-gray-600 rounded-lg p-1">
        {options.map(opt => (
            <button
                key={opt.value}
                name={name}
                onClick={() => onChange(opt.value)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${selectedValue === opt.value ? 'bg-primary-accent text-white' : 'text-text-secondary hover:bg-gray-700/50'}`}
            >
                {opt.label}
            </button>
        ))}
    </div>
);


const SettingsView: React.FC = () => {
    const { settings, updateSetting } = useSettings();

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-200">Settings</h2>
                <p className="text-gray-400 mt-2 max-w-3xl">
                    Customize your Cloud Sentinels experience. Your preferences are saved automatically.
                </p>
            </div>

            <SettingsSection title="Dashboard UI">
                <SettingRow title="Findings Snapshot Rows" description="Number of recent findings to display on the dashboard.">
                    <select
                        id="snapshotRowCount"
                        value={settings.snapshotRowCount}
                        onChange={(e) => updateSetting('snapshotRowCount', parseInt(e.target.value, 10))}
                        className="bg-[#24273A] border border-gray-600 rounded-lg py-2 px-3 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-accent"
                    >
                        <option value="5">5 Rows</option>
                        <option value="10">10 Rows</option>
                        <option value="15">15 Rows</option>
                    </select>
                </SettingRow>
            </SettingsSection>
            
            <SettingsSection title="Charts & Graphs">
                 <SettingRow title="Enable Chart Animations" description="Animate charts when they load. May impact performance.">
                     <Switch checked={settings.enableChartAnimations} onChange={(val) => updateSetting('enableChartAnimations', val)} />
                </SettingRow>
                <SettingRow title="Risk Score Style" description="Display the risk score as a semi-circle or full circle.">
                    <RadioButtonGroup 
                        name="riskScoreStyle"
                        selectedValue={settings.riskScoreStyle}
                        onChange={(val) => updateSetting('riskScoreStyle', val as any)}
                        options={[{value: 'gauge', label: 'Gauge'}, {value: 'full', label: 'Full Circle'}]}
                    />
                </SettingRow>
                 <SettingRow title="Show Risk Level" description="Show/hide the Low, Medium, High text on the Risk Score.">
                     <Switch checked={settings.showRiskLevel} onChange={(val) => updateSetting('showRiskLevel', val)} />
                </SettingRow>
                <SettingRow title="Threat Summary Range" description="Set the time range for the threat summary trend graph.">
                    <select
                        value={settings.threatTrendRange}
                        onChange={(e) => updateSetting('threatTrendRange', e.target.value as any)}
                        className="bg-[#24273A] border border-gray-600 rounded-lg py-2 px-3 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-accent"
                    >
                        <option value="1y">Last Year</option>
                        <option value="6m">Last 6 Months</option>
                    </select>
                </SettingRow>
                <SettingRow title="Show Trend Area" description="Show/hide the filled area under the threat summary line chart.">
                     <Switch checked={settings.showTrendArea} onChange={(val) => updateSetting('showTrendArea', val)} />
                </SettingRow>
                <SettingRow title="Category Chart Type" description="Display findings by category as a doughnut or pie chart.">
                     <RadioButtonGroup 
                        name="categoryChartType"
                        selectedValue={settings.categoryChartType}
                        onChange={(val) => updateSetting('categoryChartType', val as any)}
                        options={[{value: 'doughnut', label: 'Doughnut'}, {value: 'pie', label: 'Pie'}]}
                    />
                </SettingRow>
            </SettingsSection>
        </div>
    );
};

export default SettingsView;