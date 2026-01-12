
import React, { useEffect, useRef } from 'react';
import type { FindingCategory } from '../types.ts';
import { Chart, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';
import { useSettings } from '../contexts/SettingsContext.tsx';

Chart.register(ArcElement, Tooltip, Legend, DoughnutController);

interface FindingsByCategoryProps {
  data: FindingCategory[];
}

const FindingsByCategory: React.FC<FindingsByCategoryProps> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const { settings } = useSettings();
  const { categoryChartType, enableChartAnimations } = settings;

  const chartColors = ['#8A60FF', '#F56565', '#4299E1', '#38B2AC'];
  const total = data.reduce((sum, item) => sum + item.count, 0);

  useEffect(() => {
    if (!canvasRef.current || data.length === 0) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }
    
    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.name),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: chartColors,
          borderColor: 'var(--card-bg)',
          borderWidth: 4,
          borderRadius: 5,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: categoryChartType === 'doughnut' ? '70%' : '0%',
        animation: enableChartAnimations ? {} : { duration: 0 },
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            backgroundColor: 'var(--dark-bg)',
            borderColor: 'var(--primary-accent)',
            borderWidth: 1,
          }
        }
      }
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [data, categoryChartType, enableChartAnimations]);
  
  return (
    <div className="bg-card-bg p-6 rounded-lg h-full flex flex-col transition-all duration-300 hover:-translate-y-1">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-lg">Findings by Category</h2>
        <button className="text-text-secondary">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
        </button>
      </div>
      <div className="flex-grow flex items-center gap-6">
        <div className="w-1/2 h-full relative">
            <canvas ref={canvasRef}></canvas>
            {categoryChartType === 'doughnut' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-xs text-text-secondary">Total</p>
                  <p className="text-2xl font-bold">{total}</p>
              </div>
            )}
        </div>
        <div className="w-1/2 space-y-3">
            {data.map((item, index) => (
                <div key={item.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: chartColors[index]}}></div>
                    <span className="text-sm text-text-secondary flex-1">{item.name}</span>
                    <span className="font-semibold text-sm">{item.count}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default FindingsByCategory;