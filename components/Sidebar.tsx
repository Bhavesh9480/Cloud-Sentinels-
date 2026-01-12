
import React from 'react';
import { OverviewIcon, IssuesIcon, ScoringIcon, LogicIcon, HelpIcon, SettingsIcon, LogoutIcon, NewScanIcon, HistoryIcon } from './icons/NavIcons.tsx';

interface SidebarProps {
    activeView: 'overview' | 'issues' | 'scoring' | 'logic' | 'settings' | 'scanHistory';
    onNavigate: (view: 'overview' | 'issues' | 'scoring' | 'logic' | 'settings' | 'scanHistory') => void;
    onNewScanClick: () => void;
    hasScanResult: boolean;
    onLogout: () => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    isDisabled?: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, isDisabled, onClick }) => {
    
    const baseClasses = "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200";
    const activeClasses = "bg-primary-accent text-white";
    const inactiveClasses = "text-text-secondary hover:bg-card-bg hover:text-text-primary hover:-translate-y-0.5";
    const disabledClasses = "text-gray-600 bg-transparent cursor-not-allowed";

    return (
        <li>
            <button 
                onClick={onClick} 
                disabled={isDisabled} 
                className={`${baseClasses} ${isDisabled ? disabledClasses : (isActive ? activeClasses : inactiveClasses)}`}
            >
                {icon}
                <span>{label}</span>
            </button>
        </li>
    );
}

const NavSection: React.FC<{title: string}> = ({title}) => (
    <h3 className="px-4 text-xs font-semibold text-text-secondary uppercase tracking-wider">{title}</h3>
);


const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate, onNewScanClick, hasScanResult, onLogout }) => {
    return (
        <aside className="w-64 h-screen flex-shrink-0 bg-card-bg p-6 flex flex-col justify-between">
            <div>
                <h1 className="text-2xl font-bold text-text-primary mb-6 px-2">
                    Cloud Sentinels
                </h1>

                <div className="px-1 mb-6">
                    <button 
                        onClick={onNewScanClick}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary-accent text-white hover:bg-opacity-90 transition-all duration-200 shadow-[0_4px_14px_rgba(138,96,255,0.3)] hover:-translate-y-0.5"
                    >
                        <NewScanIcon />
                        <span>New Scan</span>
                    </button>
                </div>

                <nav className="space-y-6">
                    <ul className="space-y-2">
                        <NavSection title="General" />
                        <NavItem 
                            icon={<OverviewIcon />}
                            label="Overview"
                            isActive={activeView === 'overview'}
                            onClick={() => onNavigate('overview')}
                        />
                        <NavItem 
                            icon={<IssuesIcon />}
                            label="Issues"
                            isActive={activeView === 'issues'}
                            isDisabled={!hasScanResult}
                            onClick={() => onNavigate('issues')}
                        />
                         <NavItem 
                            icon={<HistoryIcon />}
                            label="Scan History"
                            isActive={activeView === 'scanHistory'}
                            onClick={() => onNavigate('scanHistory')}
                        />
                    </ul>
                     <ul className="space-y-2">
                        <NavSection title="Information" />
                        <NavItem 
                            icon={<ScoringIcon />}
                            label="Scoring Model"
                            isActive={activeView === 'scoring'}
                            onClick={() => onNavigate('scoring')}
                        />
                         <NavItem 
                            icon={<LogicIcon />}
                            label="Scan Logic"
                            isActive={activeView === 'logic'}
                            onClick={() => onNavigate('logic')}
                        />
                    </ul>
                     <ul className="space-y-2">
                        <NavSection title="Settings" />
                         <NavItem 
                            icon={<HelpIcon />}
                            label="Help & Supports"
                            isActive={false}
                            isDisabled={true}
                            onClick={() => {}}
                        />
                         <NavItem 
                            icon={<SettingsIcon />}
                            label="Settings"
                            isActive={activeView === 'settings'}
                            onClick={() => onNavigate('settings')}
                        />
                    </ul>
                </nav>
            </div>
            
            <div className="space-y-4">
                 <button 
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:bg-card-bg hover:text-text-primary transition-colors"
                 >
                    <LogoutIcon />
                    <span>Log Out</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;