
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="px-6 lg:px-8 py-4 border-b border-gray-700/50 bg-dark-bg flex-shrink-0">
      <div className="flex items-center justify-between">
        {/* Left Side: Welcome Message */}
        <div>
            <h2 className="font-bold text-text-primary">Welcome! Bhavesh</h2>
            <p className="text-xs text-text-secondary">Security is a process, not a product.</p>
        </div>
        
        {/* Right Side: Actions */}
        <div className="flex items-center gap-2">
             <button className="p-2 rounded-lg hover:bg-card-bg text-text-secondary hover:text-text-primary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 16a2 2 0 100-4 2 2 0 000 4z" /></svg>
            </button>
             <button className="p-2 rounded-lg hover:bg-card-bg text-text-secondary hover:text-text-primary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z" clipRule="evenodd" /></svg>
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
