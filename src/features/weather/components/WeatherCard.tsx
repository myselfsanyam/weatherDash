import React from 'react';
import { Droplets, Wind, Thermometer, MapPin, Star } from 'lucide-react';
import type { WeatherData } from '../weatherAPI';
import { useAppSelector } from '../../../app/hooks';

interface WeatherCardProps {
    data: WeatherData;
    isFavorite?: boolean;
    onFavoriteToggle?: (e: React.MouseEvent) => void;
    hFull?: boolean;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ data, isFavorite, onFavoriteToggle, hFull }) => {
    const { unit } = useAppSelector(state => state.settings);
    const { favorites } = useAppSelector(state => state.settings);
    const isActuallyFav = isFavorite ?? favorites.includes(data.name);

    const temp = unit === 'celsius'
        ? Math.round(data.main.temp)
        : Math.round((data.main.temp * 9 / 5) + 32);

    const feelsLike = unit === 'celsius'
        ? Math.round(data.main.feels_like)
        : Math.round((data.main.feels_like * 9 / 5) + 32);

    return (
        <div className={`bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg border border-slate-100 dark:border-slate-800 transition-all hover:shadow-xl cursor-pointer group flex flex-col ${hFull ? 'h-full' : ''}`}>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2 mb-1">
                        <MapPin className="h-5 w-5 text-amber-500" />
                        {data.name}
                        {onFavoriteToggle && (
                            <button
                                onClick={onFavoriteToggle}
                                className="ml-1 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <Star className={`h-5 w-5 ${isActuallyFav ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`} />
                            </button>
                        )}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 capitalize flex items-center gap-2">
                        {data.weather[0].description}
                    </p>
                </div>
                <img
                    src={`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`}
                    alt={data.weather[0].main}
                    className="w-16 h-16 -mt-2 -mr-2 drop-shadow-sm group-hover:scale-110 transition-transform"
                />
            </div>

            <div className="flex items-baseline gap-2 mb-6">
                <span className="text-6xl font-black tracking-tighter">
                    {temp}<span className="text-[0.6em] ml-1">°{unit === 'celsius' ? 'C' : 'F'}</span>
                </span>
                <span className="text-lg font-semibold text-slate-400 dark:text-slate-500">
                    Feels like {feelsLike}<span className="text-[0.7em] ml-0.5">°{unit === 'celsius' ? 'C' : 'F'}</span>
                </span>
            </div>

            <div className="flex-1" />

            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-slate-400 text-sm">
                        <Droplets className="h-3 w-3" /> Humidity
                    </div>
                    <span className="font-semibold">{data.main.humidity}%</span>
                </div>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-slate-400 text-sm">
                        <Wind className="h-3 w-3" /> Wind
                    </div>
                    <span className="font-semibold">{data.wind.speed} m/s</span>
                </div>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-slate-400 text-sm">
                        <Thermometer className="h-3 w-3" /> Pressure
                    </div>
                    <span className="font-semibold">{data.main.pressure} hPa</span>
                </div>
            </div>
        </div>
    );
};

export default WeatherCard;
