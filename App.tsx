
import React, { useState } from 'react';
import { SettingsProvider } from './contexts/SettingsContext.tsx';
import LoginPage from './components/LoginPage.tsx';
import DashboardApp from './components/DashboardApp.tsx';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLoginSuccess = () => {
    // In a real app, you'd handle tokens, etc. here.
    // For this demo, we'll just switch the view.
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <SettingsProvider>
      {isAuthenticated ? (
        <DashboardApp onLogout={handleLogout} />
      ) : (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      )}
    </SettingsProvider>
  );
};

export default App;