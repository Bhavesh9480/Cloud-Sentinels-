
import React from 'react';
import useParallax from '../hooks/useParallax.ts';
import useCountUp from '../hooks/useCountUp.ts';

interface SummaryCardProps {
    title: string;
    value: number;
    color: 'red' | 'orange' | 'yellow' | 'blue';
    icon: React.ReactNode;
}

const colorMap = {
    red: 'border-red-500',
    orange: 'border-orange-500',
    yellow: 'border-yellow-500',
    blue: 'border-sky-500',
};

const glowMap = {
    red: 'shadow-[0_4px_14px_rgba(239,68,68,0.3)]',
    orange: 'shadow-[0_4px_14px_rgba(249,115,22,0.3)]',
    yellow: 'shadow-[0_4px_14px_rgba(234,179,8,0.3)]',
    blue: 'shadow-[0_4px_14px_rgba(14,165,233,0.3)]',
};

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, color, icon }) => {
    const { ref, style } = useParallax(0.05);
    const animatedValue = useCountUp(value, 800);

    return (
        <div 
            ref={ref}
            className={`relative p-5 bg-[rgba(23,29,41,0.5)] rounded-lg backdrop-blur-sm border border-gray-500/20 overflow-hidden transition-all duration-300 hover:border-gray-400/40 hover:-translate-y-1`}
        >
            <div style={style} className="transition-transform duration-300 ease-out">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-5xl lg:text-6xl font-bold text-gray-100">{animatedValue}</p>
                        <p className="mt-1 text-sm font-semibold tracking-wider text-gray-400 uppercase">{title}</p>
                    </div>
                    <div className="text-gray-500">
                        {icon}
                    </div>
                </div>
            </div>
            <div className={`absolute bottom-0 left-0 right-0 h-1 ${colorMap[color].replace('border-','bg-')} ${glowMap[color]}`}></div>
        </div>
    );
};

export default SummaryCard;