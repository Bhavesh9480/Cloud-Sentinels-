
import React, { useEffect, useRef } from 'react';
import type { Finding } from '../types.ts';
import {
  Chart, LineController, LineElement, PointElement, LinearScale,
  CategoryScale, Tooltip, Filler, Legend
} from 'chart.js';
import { useSettings } from '../contexts/SettingsContext.tsx';

Chart.register(
  LineController, LineElement, PointElement, LinearScale,
  CategoryScale, Tooltip, Filler, Legend
);

interface ThreatSummaryProps {
    findings: Finding[];
}

const ThreatSummary: React.FC<ThreatSummaryProps> = ({ findings }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);
    const { settings, updateSetting } = useSettings();
    const { threatTrendRange, showTrendArea, enableChartAnimations } = settings;

    useEffect(() => {
        if (!canvasRef.current || findings.length === 0) return;

        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        const yearlyData = [280, 310, 290, 340, 380, 410, 390, 430, 400, 370, 360, 330];
        const yearlyLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        const sixMonthData = yearlyData.slice(6);
        const sixMonthLabels = yearlyLabels.slice(6);

        const trendData = threatTrendRange === '1y' ? yearlyData : sixMonthData;
        const labels = threatTrendRange === '1y' ? yearlyLabels : sixMonthLabels;


        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(138, 96, 255, 0.4)');
        gradient.addColorStop(1, 'rgba(138, 96, 255, 0)');


        if (chartRef.current) {
            chartRef.current.destroy();
        }

        chartRef.current = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Threats',
                    data: trendData,
                    borderColor: 'var(--primary-accent)',
                    borderWidth: 3,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: 'var(--primary-accent)',
                    pointHoverBackgroundColor: 'var(--primary-accent)',
                    pointHoverBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0.4,
                    fill: showTrendArea,
                    backgroundColor: gradient,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: enableChartAnimations ? {} : { duration: 0 },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        backgroundColor: '#3A3056',
                        titleColor: '#F0F0F0',
                        bodyColor: '#A0AEC0',
                        padding: 12,
                        cornerRadius: 8,
                        yAlign: 'bottom',
                        xAlign: 'center',
                        displayColors: false,
                        callbacks: {
                            title: (tooltipItems) => tooltipItems[0].label,
                            label: (tooltipItem) => `Threat Count: ${tooltipItem.raw}`,
                        },
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(128, 128, 128, 0.1)' },
                        ticks: { color: '#A0AEC0' }
                    },
                    y: {
                        grid: { color: 'rgba(128, 128, 128, 0.1)' },
                        ticks: { 
                            color: '#A0AEC0',
                            stepSize: 100,
                        },
                        beginAtZero: true,
                        max: 500
                    }
                }
            }
        });
        
        return () => {
             chartRef.current?.destroy();
        }
    }, [findings, threatTrendRange, showTrendArea, enableChartAnimations]);

    return (
        <div className="bg-card-bg p-6 rounded-lg h-full flex flex-col transition-all duration-300 hover:-translate-y-1">
            <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-lg">Threat Summary</h2>
                <select 
                    value={threatTrendRange}
                    onChange={(e) => updateSetting('threatTrendRange', e.target.value as '1y' | '6m')}
                    className="border border-gray-700/50 rounded-lg py-1 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary-accent"
                    style={{backgroundColor: 'var(--card-bg)'}}
                >
                    <option value="1y">Last Year</option>
                    <option value="6m">Last 6 Months</option>
                </select>
            </div>
            <div className="flex-grow">
                {findings.length > 0 ? (
                    <canvas ref={canvasRef}></canvas>
                ) : (
                    <div className="flex items-center justify-center h-full text-center text-text-secondary">
                        <p>No trend data available. Run more scans to see trends.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ThreatSummary;