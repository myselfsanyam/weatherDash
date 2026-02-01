import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { useAppSelector } from '../../../app/hooks';

interface TemperatureChartProps {
    data: any[]; // Forecast list
}

const TemperatureChart: React.FC<TemperatureChartProps> = ({ data }) => {
    const { unit } = useAppSelector(state => state.settings);

    const chartData = data.slice(0, 9).map(item => ({
        time: format(new Date(item.dt * 1000), 'HH:mm'),
        temp: unit === 'celsius'
            ? Math.round(item.main.temp)
            : Math.round((item.main.temp * 9 / 5) + 32),
        feels_like: unit === 'celsius'
            ? Math.round(item.main.feels_like)
            : Math.round((item.main.feels_like * 9 / 5) + 32),
    }));

    return (
        <div className="h-64 w-full">
            <h3 className="text-sm font-semibold mb-4 text-slate-500 uppercase tracking-wider">Temperature Trend (24h)</h3>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                        dataKey="time"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#64748b' }}
                        dy={10}
                    />
                    <YAxis
                        hide
                        domain={['dataMin - 2', 'dataMax + 2']}
                    />
                    <Tooltip
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="temp"
                        stroke="#f59e0b"
                        fillOpacity={1}
                        fill="url(#colorTemp)"
                        strokeWidth={3}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default TemperatureChart;
