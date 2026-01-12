
import React from 'react';
import { SparklesIcon } from './icons/MiscIcons.tsx';

interface AISummaryProps {
  summary: string | null;
  isLoading: boolean;
}

// A simple markdown-to-HTML renderer
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
    const html = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
        .replace(/\n/g, '<br />'); // Newlines
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
};

const AISummary: React.FC<AISummaryProps> = ({ summary, isLoading }) => {
  return (
    <div className="bg-gradient-to-br from-primary-accent/20 to-card-bg border border-primary-accent/30 rounded-lg p-6 transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-center gap-3 mb-4">
        <SparklesIcon className="w-6 h-6 text-primary-accent cyber-glow" />
        <h2 className="text-lg font-bold text-text-primary">Scan Summary</h2>
      </div>
      <div className="text-text-secondary prose prose-invert prose-sm max-w-none">
        {isLoading && (
            <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-gray-700/50 rounded w-3/4"></div>
                <div className="h-4 bg-gray-700/50 rounded w-1/2"></div>
                <div className="h-4 bg-gray-700/50 rounded w-5/6"></div>
            </div>
        )}
        {!isLoading && summary && <SimpleMarkdown text={summary} />}
        {!isLoading && !summary && <p>Analysis will appear here after a scan is complete.</p>}
      </div>
    </div>
  );
};

export default AISummary;