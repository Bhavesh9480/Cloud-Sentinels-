
import React, { useState, useRef } from 'react';

interface LoginFormProps {
    onLoginSuccess: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
    const [isSignup, setIsSignup] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you would validate credentials here
        // and handle signup/signin logic separately.
        onLoginSuccess();
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const card = cardRef.current;
        if (!card) return;

        const { left, top, width, height } = card.getBoundingClientRect();
        const x = e.clientX - left;
        const y = e.clientY - top;

        const rotateX = -1 * ((y - height / 2) / (height / 2)) * 8; // Max rotation 8 degrees
        const rotateY = ((x - width / 2) / (width / 2)) * 8; // Max rotation 8 degrees

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
    };

    const handleMouseLeave = () => {
        const card = cardRef.current;
        if (!card) return;
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };

    return (
        <div 
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ transition: 'transform 0.3s ease-out' }}
            className="w-full max-w-md p-8 space-y-6 bg-card-bg/80 backdrop-blur-md rounded-xl shadow-2xl border border-gray-700/50"
        >
            <div className="text-center">
                <h1 className="text-3xl font-bold text-text-primary">
                    {isSignup ? 'Create Account' : 'Cloud Sentinels'}
                </h1>
                <p className="mt-2 text-text-secondary">
                    {isSignup ? 'Get started with a free account.' : 'Secure your cloud. Gain visibility.'}
                </p>
            </div>
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isSignup ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="fullname" className="block text-sm font-medium text-text-secondary">
                                Full Name
                            </label>
                            <div className="mt-1">
                                <input id="fullname" name="fullname" type="text" autoComplete="name" className="block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-accent" style={{backgroundColor: 'var(--dark-bg)'}} placeholder="Bhavesh Prajapati" />
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-text-secondary">
                        Email Address
                    </label>
                    <div className="mt-1">
                        <input id="email" name="email" type="email" autoComplete="email" required className="block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-accent" style={{backgroundColor: 'var(--dark-bg)'}} placeholder="you@example.com" />
                    </div>
                </div>

                <div>
                    <label htmlFor="password"className="block text-sm font-medium text-text-secondary">
                        Password
                    </label>
                    <div className="mt-1">
                        <input id="password" name="password" type="password" autoComplete="current-password" required className="block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-accent" style={{backgroundColor: 'var(--dark-bg)'}} placeholder="••••••••" />
                    </div>
                </div>

                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isSignup ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="confirm-password"className="block text-sm font-medium text-text-secondary">
                                Confirm Password
                            </label>
                            <div className="mt-1">
                                <input id="confirm-password" name="confirm-password" type="password" required={isSignup} className="block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-accent" style={{backgroundColor: 'var(--dark-bg)'}} placeholder="••••••••" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className={`flex items-center justify-between ${isSignup ? 'hidden' : 'flex'}`}>
                    <div className="flex items-center">
                        <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-primary-accent bg-gray-700 border-gray-600 rounded focus:ring-primary-accent" />
                        <label htmlFor="remember-me" className="ml-2 block text-sm text-text-secondary"> Remember me </label>
                    </div>
                    <div className="text-sm">
                        <a href="#" className="font-medium text-primary-accent hover:text-opacity-80"> Forgot your password? </a>
                    </div>
                </div>

                <div>
                    <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-accent hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-accent transition-all duration-200">
                        {isSignup ? 'Sign Up' : 'Sign In'}
                    </button>
                </div>
            </form>
             <p className="text-center text-sm text-text-secondary">
                {isSignup ? 'Already have an account?' : 'Not a member?'}
                <button onClick={() => setIsSignup(!isSignup)} className="ml-1 font-medium text-primary-accent hover:text-opacity-80">
                    {isSignup ? 'Sign In' : 'Sign Up'}
                </button>
            </p>
        </div>
    );
};

export default LoginForm;
