
import React from 'react';
import ParallaxBackground from './ParallaxBackground.tsx';
import LoginForm from './LoginForm.tsx';

interface LoginPageProps {
    onLoginSuccess: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
    return (
        <div className="relative w-full h-screen bg-[#0d1117] overflow-hidden flex items-center justify-center">
            <ParallaxBackground />
            <div className="relative z-10">
                <LoginForm onLoginSuccess={onLoginSuccess} />
            </div>
        </div>
    );
};

export default LoginPage;