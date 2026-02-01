import React, { useEffect, useState, useRef } from 'react';
import { fetchWeatherByCity } from '../weatherAPI';
import WeatherCard from './WeatherCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CAROUSEL_CITIES = ['New York', 'Tokyo', 'Dubai', 'London', 'Sydney'];
const GRID_CITIES = ['Singapore', 'Paris', 'Los Angeles', 'Mumbai'];

import { useAppSelector } from '../../../app/hooks';
import { useNavigate } from 'react-router-dom';

const FeaturedCities: React.FC = () => {
    const { unit } = useAppSelector(state => state.settings);
    const navigate = useNavigate();
    const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-');
    const [carouselData, setCarouselData] = useState<any[]>([]);
    const [gridData, setGridData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const timerRef = useRef<any>(null);

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            try {
                const cPromises = CAROUSEL_CITIES.map(city => fetchWeatherByCity(city));
                const gPromises = GRID_CITIES.map(city => fetchWeatherByCity(city));

                const [cResults, gResults] = await Promise.all([
                    Promise.all(cPromises),
                    Promise.all(gPromises)
                ]);

                setCarouselData(cResults);
                setGridData(gResults);
            } catch (e) {
                console.error("Failed to fetch featured cities", e);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    // Auto-slide logic
    useEffect(() => {
        startTimer();
        return () => stopTimer();
    }, [carouselData.length]);

    const startTimer = () => {
        stopTimer();
        if (carouselData.length > 0) {
            timerRef.current = setInterval(() => {
                setActiveIndex(prev => (prev + 1) % carouselData.length);
            }, 5000); // 5 seconds
        }
    };

    const stopTimer = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    };

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        stopTimer();
        setActiveIndex(prev => (prev + 1) % carouselData.length);
        startTimer();
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        stopTimer();
        setActiveIndex(prev => (prev - 1 + carouselData.length) % carouselData.length);
        startTimer();
    };

    if (loading) return (
        <div className="space-y-8">
            <div className="animate-pulse h-80 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-40 bg-slate-100 dark:bg-slate-800 rounded-xl"></div>)}
            </div>
        </div>
    );

    const activeCity = carouselData[activeIndex];

    return (
        <div className="space-y-12">
            {/* Large Hero Carousel */}
            {activeCity && (
                <section className="relative group">
                    <h2 className="text-2xl font-bold mb-6">Featured Cities</h2>

                    <div
                        className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-2xl cursor-pointer transition-transform hover:scale-[1.01]"
                        onClick={() => navigate(`/city/${slugify(activeCity.name)}`)}
                    >
                        {/* Background with blurry weather vibe */}
                        <div className={`absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 dark:from-slate-800 dark:to-slate-900 transition-colors duration-1000`} />

                        {/* Content Overlay */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8 pb-12 text-center bg-black/20 backdrop-blur-sm">
                            <h3 className="text-4xl md:text-6xl font-black tracking-tight mb-4 drop-shadow-lg">
                                {activeCity.name}
                            </h3>
                            <div className="flex items-center gap-4 mb-6">
                                <img
                                    src={`https://openweathermap.org/img/wn/${activeCity.weather[0].icon}@4x.png`}
                                    alt={activeCity.weather[0].description}
                                    className="w-24 h-24 md:w-32 md:h-32 drop-shadow-md"
                                />
                                <div className="text-left">
                                    <p className="text-5xl md:text-7xl font-bold">
                                        {unit === 'celsius'
                                            ? Math.round(activeCity.main.temp)
                                            : Math.round((activeCity.main.temp * 9 / 5) + 32)}
                                        <span className="text-[0.6em] ml-1">°{unit === 'celsius' ? 'C' : 'F'}</span>
                                    </p>
                                    <p className="text-xl md:text-2xl capitalize opacity-90">
                                        {activeCity.weather[0].description}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-8 md:gap-16 text-center mt-8 p-6 bg-white/10 rounded-2xl backdrop-blur-md">
                                <div>
                                    <p className="text-sm uppercase tracking-wider opacity-70">Humidity</p>
                                    <p className="text-xl font-bold">{activeCity.main.humidity}%</p>
                                </div>
                                <div>
                                    <p className="text-sm uppercase tracking-wider opacity-70">Wind</p>
                                    <p className="text-xl font-bold">{Math.round(activeCity.wind.speed)} m/s</p>
                                </div>
                                <div>
                                    <p className="text-sm uppercase tracking-wider opacity-70">Feels Like</p>
                                    <p className="text-xl font-bold">
                                        {unit === 'celsius'
                                            ? Math.round(activeCity.main.feels_like)
                                            : Math.round((activeCity.main.feels_like * 9 / 5) + 32)}
                                        <span className="text-[0.7em] ml-0.5">°{unit === 'celsius' ? 'C' : 'F'}</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Buttons */}
                        <button
                            onClick={handlePrev}
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white transition-all opacity-0 group-hover:opacity-100"
                        >
                            <ChevronLeft className="h-8 w-8" />
                        </button>
                        <button
                            onClick={handleNext}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white transition-all opacity-0 group-hover:opacity-100"
                        >
                            <ChevronRight className="h-8 w-8" />
                        </button>

                        {/* Pagination Dots */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            {carouselData.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        stopTimer();
                                        setActiveIndex(idx);
                                        startTimer();
                                    }}
                                    className={`h-2 rounded-full transition-all duration-300 ${idx === activeIndex ? 'bg-white w-6' : 'bg-white/50 w-2'}`}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section>
                <h2 className="text-xl font-bold mb-6">Popular Destinations</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {gridData.map((cityData) => (
                        <div key={cityData.id} onClick={() => navigate(`/city/${slugify(cityData.name)}`)} className="h-full">
                            <WeatherCard data={cityData} hFull />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default FeaturedCities;
