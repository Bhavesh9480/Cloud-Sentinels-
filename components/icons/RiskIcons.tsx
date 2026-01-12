
import React from 'react';

export const IamRiskIcon: React.FC<{ style?: React.CSSProperties, className?: string }> = ({ style, className }) => (
    <svg style={style} xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H5v-2H3v-2H1v-4a6 6 0 016-6h1m7 4a2 2 0 00-2-2m-2-2a2 2 0 00-2 2" />
    </svg>
);

export const NetworkRiskIcon: React.FC<{ style?: React.CSSProperties, className?: string }> = ({ style, className }) => (
    <svg style={style} xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h1a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.7 9.245l.016.025M16.245 9.22l.016.025M12 19.25V21M3.34 16.025l1.01.725M20.66 16.025l-1.01.725M18.945 11H21M12 3a9 9 0 100 18 9 9 0 000-18z" />
    </svg>
);

export const StorageRiskIcon: React.FC<{ style?: React.CSSProperties, className?: string }> = ({ style, className }) => (
    <svg style={style} xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7a8 8 0 0116 0" />
    </svg>
);

export const EncryptionRiskIcon: React.FC<{ style?: React.CSSProperties, className?: string }> = ({ style, className }) => (
    <svg style={style} xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);
