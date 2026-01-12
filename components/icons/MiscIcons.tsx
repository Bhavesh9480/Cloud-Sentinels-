
import React from 'react';

export const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const SearchIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 01-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
    </svg>
);

export const SparklesIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M10.868 2.884c.321-.772 1.433-.772 1.754 0l.295.712a.5.5 0 00.484.343h.749c.813 0 1.16.994.526 1.543l-.6.435a.5.5 0 00-.18.56l.278.67c.31.748-.567 1.4-1.252.923l-.62-.446a.5.5 0 00-.576 0l-.62.446c-.685.478-1.562-.175-1.252-.923l.278-.67a.5.5 0 00-.18-.56l-.6-.435c-.633-.549-.287-1.543.526-1.543h.749a.5.5 0 00.484-.343l.295-.712zM5.153 8.153c.321-.772 1.433-.772 1.754 0l.295.712a.5.5 0 00.484.343h.749c.813 0 1.16.994.526 1.543l-.6.435a.5.5 0 00-.18.56l.278.67c.31.748-.567 1.4-1.252.923l-.62-.446a.5.5 0 00-.576 0l-.62.446c-.685.478-1.562-.175-1.252-.923l.278-.67a.5.5 0 00-.18-.56l-.6-.435c-.633-.549-.287-1.543.526-1.543h.749a.5.5 0 00.484-.343l.295-.712zM15.153 8.153c.321-.772 1.433-.772 1.754 0l.295.712a.5.5 0 00.484.343h.749c.813 0 1.16.994.526 1.543l-.6.435a.5.5 0 00-.18.56l.278.67c.31.748-.567 1.4-1.252.923l-.62-.446a.5.5 0 00-.576 0l-.62.446c-.685.478-1.562-.175-1.252-.923l.278-.67a.5.5 0 00-.18-.56l-.6-.435c-.633-.549-.287-1.543.526-1.543h.749a.5.5 0 00.484-.343l.295-.712z" clipRule="evenodd" />
    </svg>
);