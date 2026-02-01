import React from 'react';
import { format, isSameDay } from 'date-fns';
import { useAppSelector } from '../../../app/hooks';

interface ForecastListProps {
    data: any[];
}

const ForecastList: React.FC<ForecastListProps> = ({ data }) => {
    const { unit } = useAppSelector(state => state.settings);

    // Group by day, take one reading per day (e.g., noon)
    const dailyForecast = data.reduce((acc: any[], item: any) => {
        const date = new Date(item.dt_txt);
        const existingDay = acc.find(d => isSameDay(new Date(d.dt_txt), date));
        if (!existingDay && date.getHours() >= 12) {
            acc.push(item);
        }
        return acc;
    }, []).slice(0, 5); // Next 5 days

    const getTemp = (val: number) => unit === 'celsius' ? Math.round(val) : Math.round((val * 9 / 5) + 32);

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-semibold mb-2 text-slate-500 uppercase tracking-wider">5-Day Forecast</h3>
            {dailyForecast.map((item) => (
                <div key={item.dt} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <span className="w-20 font-medium text-slate-700 dark:text-slate-300">
                        {format(new Date(item.dt * 1000), 'EEEE')}
                    </span>
                    <div className="flex items-center gap-2">
                        <img
                            src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                            alt={item.weather[0].main}
                            className="w-8 h-8"
                        />
                        <span className="text-sm text-slate-500 capitalize hidden sm:block">
                            {item.weather[0].description}
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="font-bold text-lg">{getTemp(item.main.temp)}<span className="text-[0.7em] ml-0.5">°{unit === 'celsius' ? 'C' : 'F'}</span></span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ForecastList;
