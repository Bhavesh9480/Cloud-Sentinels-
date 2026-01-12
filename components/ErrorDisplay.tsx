
import React from 'react';
import type { DetailedError } from '../types.ts';
import { AlertTriangleIcon } from './icons/StatusIcons.tsx';

interface ErrorDisplayProps {
    error: DetailedError;
}

const renderValue = (key: string, value: string) => {
    const isUrl = key.toLowerCase().includes('url');
    if (isUrl) {
        return <a href={value} target="_blank" rel="noopener noreferrer" className="text-sky-400 underline hover:text-sky-300">{value}</a>;
    }
    // Simple regex to find and link URLs within the main message body
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = value.split(urlRegex);
    return parts.map((part, index) => {
        if (part.match(urlRegex)) {
            return <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="text-sky-400 underline hover:text-sky-300">Enable API</a>;
        }
        return part;
    });
};

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error }) => {
    return (
        <div className="flex flex-col h-full p-6 bg-red-900/20 border border-red-500/50 rounded-lg text-red-300 animate-fade-in font-mono text-sm">
            <div className="flex items-center mb-4">
                <AlertTriangleIcon className="w-6 h-6 text-red-400 mr-3 flex-shrink-0" />
                <p className="text-lg font-bold text-red-200">Scan Failed</p>
            </div>
            
            <div className="p-4 bg-black/30 rounded-md overflow-x-auto">
                <p className="whitespace-pre-wrap text-gray-300 mb-4">{renderValue('message', error.message)}</p>

                {error.reason && (
                    <p className="mb-2"><span className="text-red-400 font-semibold">reason:</span> "{error.reason}"</p>
                )}
                {error.domain && (
                    <p className="mb-4"><span className="text-red-400 font-semibold">domain:</span> "{error.domain}"</p>
                )}

                {error.metadata && error.metadata.length > 0 && (
                     <ul className="space-y-3">
                        {error.metadata.map((meta, index) => (
                            <li key={index}>
                                <span className="text-gray-400">• metadata &#123;</span>
                                <div className="pl-6 border-l border-gray-700/50 ml-2">
                                    <p>
                                        <span className="text-purple-400">key:</span> "{meta.key}"
                                    </p>
                                    <p>
                                        <span className="text-purple-400">value:</span> "{renderValue(meta.key, meta.value)}"
                                    </p>
                                </div>
                                <span className="text-gray-400">&#125;</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default ErrorDisplay;