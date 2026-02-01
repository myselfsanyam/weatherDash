import React, { useState } from 'react';
import {
    ComposedChart,
    Area,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';
import { useAppSelector } from '../../../app/hooks';

interface WeatherAnalyticsChartProps {
    data: any[]; // Forecast list
}

const WeatherAnalyticsChart: React.FC<WeatherAnalyticsChartProps> = ({ data }) => {
    const { unit } = useAppSelector(state => state.settings);
    const [activeMetrics, setActiveMetrics] = useState({
        temperature: true,
        wind: false,
        precipitation: true
    });

    const chartData = data.slice(0, 16).map(item => ({
        time: format(new Date(item.dt * 1000), 'HH:mm'),
        displayTime: format(new Date(item.dt * 1000), 'MMM d, HH:mm'),
        temp: unit === 'celsius'
            ? Math.round(item.main.temp)
            : Math.round((item.main.temp * 9 / 5) + 32),
        wind: Math.round(item.wind.speed),
        precip: Math.round((item.pop || 0) * 100),
    }));

    const toggleMetric = (metric: keyof typeof activeMetrics) => {
        setActiveMetrics(prev => ({ ...prev, [metric]: !prev[metric] }));
    };

    return (
        <div className="h-80 w-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h3 className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest">Weather Analytics</h3>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                    <button
                        onClick={() => toggleMetric('temperature')}
                        className="flex items-center gap-2 group"
                    >
                        <div className={`w-8 sm:w-10 h-4 sm:h-5 rounded-full relative transition-all duration-300 ${activeMetrics.temperature ? 'bg-amber-500 shadow-lg shadow-amber-500/30' : 'bg-slate-200 dark:bg-slate-700'}`}>
                            <div className={`absolute top-0.5 sm:top-1 left-0.5 sm:left-1 w-3 h-3 bg-white rounded-full transition-all duration-300 ${activeMetrics.temperature ? 'translate-x-4 sm:translate-x-5' : 'translate-x-0'}`} />
                        </div>
                        <span className={`text-[10px] sm:text-xs font-black uppercase tracking-tighter transition-colors ${activeMetrics.temperature ? 'text-amber-600' : 'text-slate-400'}`}>Temp {unit === 'celsius' ? '°C' : '°F'}</span>
                    </button>

                    <button
                        onClick={() => toggleMetric('wind')}
                        className="flex items-center gap-2 group"
                    >
                        <div className={`w-8 sm:w-10 h-4 sm:h-5 rounded-full relative transition-all duration-300 ${activeMetrics.wind ? 'bg-blue-500 shadow-lg shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-700'}`}>
                            <div className={`absolute top-0.5 sm:top-1 left-0.5 sm:left-1 w-3 h-3 bg-white rounded-full transition-all duration-300 ${activeMetrics.wind ? 'translate-x-4 sm:translate-x-5' : 'translate-x-0'}`} />
                        </div>
                        <span className={`text-[10px] sm:text-xs font-black uppercase tracking-tighter transition-colors ${activeMetrics.wind ? 'text-blue-600' : 'text-slate-400'}`}>Wind</span>
                    </button>

                    <button
                        onClick={() => toggleMetric('precipitation')}
                        className="flex items-center gap-2 group transition-all"
                    >
                        <div className={`w-8 sm:w-10 h-4 sm:h-5 rounded-full relative transition-all duration-300 ${activeMetrics.precipitation ? 'bg-indigo-500 shadow-lg shadow-indigo-500/30' : 'bg-slate-200 dark:bg-slate-700'}`}>
                            <div className={`absolute top-0.5 sm:top-1 left-0.5 sm:left-1 w-3 h-3 bg-white rounded-full transition-all duration-300 ${activeMetrics.precipitation ? 'translate-x-4 sm:translate-x-5' : 'translate-x-0'}`} />
                        </div>
                        <span className={`text-[10px] sm:text-xs font-black uppercase tracking-tighter transition-colors ${activeMetrics.precipitation ? 'text-indigo-600' : 'text-slate-400'}`}>Precip</span>
                    </button>
                </div>
            </div>

            <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis
                            dataKey="time"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            dy={10}
                        />
                        <YAxis
                            yAxisId="left"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            domain={['dataMin - 10', 'dataMax + 10']}
                        />
                        <YAxis
                            yAxisId="right"
                            orientation="right"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            domain={[0, 100]}
                        />

                        <Tooltip
                            contentStyle={{
                                borderRadius: '16px',
                                border: 'none',
                                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                padding: '12px'
                            }}
                            itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                        />

                        {activeMetrics.precipitation && (
                            <Bar
                                yAxisId="right"
                                dataKey="precip"
                                name="Rain Prob %"
                                fill="#818cf8"
                                radius={[4, 4, 0, 0]}
                                barSize={20}
                                opacity={0.6}
                            />
                        )}

                        {activeMetrics.wind && (
                            <Area
                                yAxisId="left"
                                type="monotone"
                                dataKey="wind"
                                name="Wind Speed"
                                stroke="#3b82f6"
                                fill="#3b82f6"
                                fillOpacity={0.1}
                                strokeWidth={2}
                            />
                        )}

                        {activeMetrics.temperature && (
                            <Line
                                yAxisId="left"
                                type="monotone"
                                dataKey="temp"
                                name={`Temp (°${unit === 'celsius' ? 'C' : 'F'})`}
                                stroke="#f59e0b"
                                strokeWidth={4}
                                dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                            />
                        )}
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default WeatherAnalyticsChart;
