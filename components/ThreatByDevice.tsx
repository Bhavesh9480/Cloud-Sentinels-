
import React, { useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, DoughnutController } from 'chart.js';

Chart.register(ArcElement, Tooltip, DoughnutController);

interface ThreatsByAssetData {
    id: string;
    count: number;
    percentage: number;
}

interface ThreatsByAssetProps {
  data: ThreatsByAssetData[];
}

const AssetIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-text-secondary" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.75 2.75a.75.75 0 00-1.5 0V4a.75.75 0 001.5 0V2.75z" />
        <path fillRule="evenodd" d="M3 5.75A2.75 2.75 0 015.75 3h8.5A2.75 2.75 0 0117 5.75v8.5A2.75 2.75 0 0114.25 17h-8.5A2.75 2.75 0 013 14.25v-8.5zM5.75 4.5a1.25 1.25 0 00-1.25 1.25v8.5a1.25 1.25 0 001.25 1.25h8.5a1.25 1.25 0 001.25-1.25v-8.5a1.25 1.25 0 00-1.25-1.25h-8.5z" clipRule="evenodd" />
    </svg>
);

const MiniChart: React.FC<{ percentage: number }> = ({ percentage }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);

    const color = percentage > 25 ? 'red-500' : 'orange-500';

    useEffect(() => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;
        
        if (chartRef.current) chartRef.current.destroy();

        chartRef.current = new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [percentage, 100 - percentage],
                    backgroundColor: [color, '#4A5568'],
                    borderWidth: 0,
                    borderRadius: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '75%',
                plugins: { tooltip: { enabled: false } },
                animation: { duration: 0 }
            }
        });

        return () => chartRef.current?.destroy();
    }, [percentage, color]);

    return (
        <div className="w-10 h-10 relative">
            <canvas ref={canvasRef}></canvas>
            <div className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{color}}>
                {percentage}%
            </div>
        </div>
    );
};


const ThreatsByAsset: React.FC<ThreatsByAssetProps> = ({ data }) => {
  return (
    <div className="bg-card-bg p-6 rounded-lg h-full flex flex-col transition-all duration-300 hover:-translate-y-1">
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <h2 className="font-bold text-lg">Findings by Asset</h2>
        <button className="text-text-secondary">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
        </button>
      </div>
      <div className="overflow-y-auto flex-grow pr-2 space-y-2">
        {data.length > 0 ? data.map(asset => (
            <div key={asset.id} className="flex items-center justify-between p-3 rounded-md" style={{backgroundColor: 'var(--dark-bg)'}}>
                <div className="flex items-center gap-3">
                    <AssetIcon />
                    <div>
                        <p className="text-xs text-text-secondary">Asset</p>
                        <p className="font-semibold text-sm">{asset.id}</p>
                    </div>
                </div>
                <MiniChart percentage={asset.percentage} />
            </div>
        )) : (
            <div className="flex items-center justify-center h-full text-text-secondary text-sm">
                No asset data available.
            </div>
        )}
      </div>
    </div>
  );
};

export default ThreatsByAsset;
