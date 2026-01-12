
import React, { useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, DoughnutController } from 'chart.js';
import { useSettings } from '../contexts/SettingsContext.tsx';

Chart.register(ArcElement, Tooltip, DoughnutController);

interface RiskScoreProps {
  score: number;
}

const RiskScore: React.FC<RiskScoreProps> = ({ score }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const { settings } = useSettings();
  const { riskScoreStyle, showRiskLevel, enableChartAnimations } = settings;

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    if (chartRef.current) {
      chartRef.current.destroy();
    }
    
    const gradient = ctx.createLinearGradient(0, 0, 200, 0);
    gradient.addColorStop(0, '#F6AD55'); // orange-400
    gradient.addColorStop(0.5, '#F56565'); // red-500
    gradient.addColorStop(1, '#8A60FF'); // primary-accent
    
    const scoreValue = score;
    const remainingValue = 1000 - scoreValue;

    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [scoreValue, remainingValue],
          backgroundColor: [gradient, '#2D3748'],
          borderWidth: 0,
          borderRadius: 20,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '80%',
        rotation: riskScoreStyle === 'gauge' ? 270 : 0,
        circumference: riskScoreStyle === 'gauge' ? 180 : 360,
        animation: enableChartAnimations ? {} : { duration: 0 },
        plugins: {
          tooltip: { enabled: false }
        }
      }
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [score, riskScoreStyle, enableChartAnimations]);

  const getRiskLevel = (s: number) => {
    if (s > 700) return { text: 'High', color: 'bg-red-500' };
    if (s > 400) return { text: 'Medium', color: 'bg-orange-500' };
    return { text: 'Low', color: 'bg-green-500' };
  };

  const riskLevel = getRiskLevel(score);

  return (
    <div className="bg-card-bg p-6 rounded-lg h-full flex flex-col transition-all duration-300 hover:-translate-y-1">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-lg">Risk Score</h2>
         <button className="text-text-secondary">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
        </button>
      </div>
      <div className="flex-grow relative flex items-center justify-center">
        <canvas ref={canvasRef}></canvas>
        <div className="absolute flex flex-col items-center justify-center">
            <p className="text-xs text-text-secondary">Score</p>
            <p className="text-4xl font-bold">{score}</p>
            {showRiskLevel && <span className={`px-2 py-0.5 rounded-full text-xs font-semibold text-white ${riskLevel.color}`}>{riskLevel.text}</span>}
        </div>
      </div>
    </div>
  );
};

export default RiskScore;