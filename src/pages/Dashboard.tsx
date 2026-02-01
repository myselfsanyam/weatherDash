import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import WeatherCard from '../features/weather/components/WeatherCard';
import { getWeather, getFavoritesWeather, setCity } from '../features/weather/weatherSlice';
import { Star, ChevronDown, ChevronUp } from 'lucide-react';
import { addFavorite, removeFavorite } from '../features/settings/settingsSlice';
import FeaturedCities from '../features/weather/components/FeaturedCities';
import WeatherAnalyticsChart from '../features/weather/components/WeatherAnalyticsChart';
import ForecastList from '../features/weather/components/ForecastList';
import { clearError, clearSearch } from '../features/weather/weatherSlice';

import { useNavigate, useParams } from 'react-router-dom';

const Dashboard: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { cityName } = useParams();
    const { searchResult, favoritesWeather, loading, error } = useAppSelector((state) => state.weather);
    const { favorites, unit } = useAppSelector((state) => state.settings);

    const [showDetails, setShowDetails] = useState(false);

    const unslugify = (text: string) => text.replace(/-/g, ' ');
    const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-');

    useEffect(() => {
        if (favorites.length > 0) {
            dispatch(getFavoritesWeather(favorites));
        }
    }, [dispatch, favorites]);

    useEffect(() => {
        if (cityName) {
            const rawCityName = unslugify(cityName);
            dispatch(setCity(rawCityName));
            dispatch(getWeather(rawCityName));
            setShowDetails(true);
        } else {
            // Back to homepage: Clear the city-specific data
            dispatch(clearSearch());
            setShowDetails(false);
        }
    }, [dispatch, cityName]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                dispatch(clearError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [dispatch, error]);

    useEffect(() => {
        // Auto-refresh logic (every 60s)
        const refreshInterval = setInterval(() => {
            if (cityName && !loading) {
                const rawCityName = unslugify(cityName);
                dispatch(getWeather(rawCityName));
            }
        }, 60000);

        return () => clearInterval(refreshInterval);
    }, [dispatch, cityName, loading]);

    useEffect(() => {
        // If the error is specifically "correct city name", navigate to 404
        if (error === 'Please enter a correct city name') {
            navigate('/404', { replace: true });
        }
    }, [error, navigate]);

    // Dew Point calculation
    const calculateDewPoint = (temp: number, humidity: number) => {
        const a = 17.27;
        const b = 237.7;
        const gamma = (a * temp) / (b + temp) + Math.log(humidity / 100);
        return (b * gamma) / (a - gamma);
    };

    const handleCardClick = (city: string) => {
        navigate(`/city/${slugify(city)}`);
    };

    const isFavorite = (city: string) => favorites.includes(city);

    const toggleFavorite = (e: React.MouseEvent, city: string) => {
        e.stopPropagation();
        if (isFavorite(city)) {
            dispatch(removeFavorite(city));
        } else {
            dispatch(addFavorite(city));
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {error && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                    {error}
                </div>
            )}

            {/* Search Result Section */}
            {searchResult.weather && (
                <section className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold">Weather stats</h2>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={(e) => toggleFavorite(e, searchResult.weather!.name)}
                                className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-amber-500 transition-colors"
                            >
                                <Star className={`h-5 w-5 ${isFavorite(searchResult.weather!.name) ? 'fill-amber-500 text-amber-500' : ''}`} />
                                {isFavorite(searchResult.weather!.name) ? 'Favorited' : 'Add to Favorites'}
                            </button>
                            <button
                                onClick={() => setShowDetails(!showDetails)}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                            >
                                {showDetails ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                    <div onClick={() => setShowDetails(!showDetails)}>
                        <WeatherCard data={searchResult.weather} />
                    </div>

                    <div className={`grid transition-all duration-500 ease-in-out ${showDetails ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 overflow-hidden'}`}>
                        <div className="min-h-0 overflow-hidden">
                            <div className="pt-8 flex flex-col gap-8">
                                {/* Analytics Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <p className="text-xs uppercase text-slate-500 font-bold mb-1">Dew Point</p>
                                        <p className="text-xl font-black">
                                            {unit === 'celsius'
                                                ? Math.round(calculateDewPoint(searchResult.weather.main.temp, searchResult.weather.main.humidity))
                                                : Math.round((calculateDewPoint(searchResult.weather.main.temp, searchResult.weather.main.humidity) * 9 / 5) + 32)}
                                            <span className="text-[0.7em] ml-0.5">°{unit === 'celsius' ? 'C' : 'F'}</span>
                                        </p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <p className="text-xs uppercase text-slate-500 font-bold mb-1">Visibility</p>
                                        <p className="text-xl font-black">{(searchResult.weather.visibility / 1000).toFixed(1)} km</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <p className="text-xs uppercase text-slate-500 font-bold mb-1">Cloudiness</p>
                                        <p className="text-xl font-black">{searchResult.weather.clouds.all}%</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <p className="text-xs uppercase text-slate-500 font-bold mb-1">Pressure</p>
                                        <p className="text-xl font-black">{searchResult.weather.main.pressure} hPa</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-inner border border-slate-100 dark:border-slate-800">
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl">
                                        <WeatherAnalyticsChart data={searchResult.forecast!.list} />
                                    </div>
                                    <div>
                                        <ForecastList data={searchResult.forecast!.list} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {loading && <div className="text-center p-8 text-slate-500 animate-pulse">Updating weather data...</div>}

            {/* Favorites Section */}
            {favorites.length > 0 && (
                <section>
                    <h2 className="text-xl font-bold mb-4">Favorite Cities</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favoritesWeather.map(data => (
                            <div key={data.id} onClick={() => handleCardClick(data.name)} className="relative">
                                <WeatherCard
                                    data={data}
                                    onFavoriteToggle={(e) => toggleFavorite(e, data.name)}
                                />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Homepage Content - Shown when no search result and no city is being loaded from URL */}
            {!searchResult.weather && !cityName && (
                <FeaturedCities />
            )}
        </div>
    );
};

export default Dashboard;
