import axios from 'axios';

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export interface WeatherData {
    id: number;
    name: string;
    coord: { lat: number; lon: number };
    main: {
        temp: number;
        humidity: number;
        pressure: number;
        feels_like: number;
    };
    weather: Array<{
        id: number;
        main: string;
        description: string;
        icon: string;
    }>;
    wind: {
        speed: number;
        deg: number;
    };
    visibility: number;
    clouds: { all: number };
    dt: number;
}

export interface ForecastItem {
    dt: number;
    main: {
        temp: number;
        feels_like: number;
        humidity: number;
        pressure: number;
    };
    weather: Array<{
        icon: string;
        description: string;
    }>;
    wind: {
        speed: number;
    };
    visibility: number;
    clouds: { all: number };
    dt_txt: string;
    pop?: number; // Probability of precipitation
}

export interface ForecastData {
    list: ForecastItem[];
    city: {
        name: string;
        sunrise: number;
        sunset: number;
    };
}

// Mock data
const MOCK_WEATHER: WeatherData = {
    id: 2643743,
    name: "London",
    coord: { lat: 51.51, lon: -0.13 },
    main: { temp: 15, humidity: 82, pressure: 1012, feels_like: 14 },
    weather: [{ id: 800, main: "Clear", description: "clear sky", icon: "01d" }],
    wind: { speed: 4.1, deg: 80 },
    visibility: 10000,
    clouds: { all: 0 },
    dt: Date.now() / 1000
};

const MOCK_FORECAST: ForecastData = {
    city: { name: "London", sunrise: 1620000000, sunset: 1620050000 },
    list: Array.from({ length: 40 }, (_, i) => ({
        dt: Date.now() / 1000 + i * 10800, // Every 3 hours
        dt_txt: new Date(Date.now() + i * 10800000).toISOString(),
        main: {
            temp: 15 + Math.sin(i / 8) * 5,
            feels_like: 14 + Math.sin(i / 8) * 5,
            humidity: 60 + Math.random() * 20,
            pressure: 1012,
        },
        weather: [{ icon: "01d", description: "clear" }],
        wind: { speed: 4 + Math.random() * 2 },
        visibility: 10000,
        clouds: { all: Math.floor(Math.random() * 100) },
        pop: Math.random() * 0.5
    }))
};

// Cache object: key -> { data, timestamp }
const CACHE = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 60 * 1000; // 60 seconds

export const fetchWeatherByCity = async (city: string): Promise<WeatherData> => {
    const cacheKey = `weather_${city.toLowerCase()}`;
    const cached = CACHE.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log(`Serving cached weather for ${city}`);
        return cached.data;
    }

    if (!API_KEY) {
        // console.warn("No API Key found, returning mock data");
        await new Promise(resolve => setTimeout(resolve, 300));
        return { ...MOCK_WEATHER, name: city };
    }

    try {
        const response = await axios.get(`${BASE_URL}/weather`, {
            params: {
                q: city,
                units: 'metric',
                appid: API_KEY,
            },
        });
        CACHE.set(cacheKey, { data: response.data, timestamp: Date.now() });
        return response.data;
    } catch (error) {
        console.warn(`API Error for ${city}, falling back to mock data`, error);
        return { ...MOCK_WEATHER, name: city, id: Math.random() }; // basic fallback
    }
};

export const fetchForecastByCity = async (city: string): Promise<ForecastData> => {
    const cacheKey = `forecast_${city.toLowerCase()}`;
    const cached = CACHE.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log(`Serving cached forecast for ${city}`);
        return cached.data;
    }

    if (!API_KEY) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return { ...MOCK_FORECAST, city: { ...MOCK_FORECAST.city, name: city } };
    }
    const response = await axios.get(`${BASE_URL}/forecast`, {
        params: { q: city, units: 'metric', appid: API_KEY }
    });

    CACHE.set(cacheKey, { data: response.data, timestamp: Date.now() });
    return response.data;
};

export const fetchCitySuggestions = async (query: string): Promise<any[]> => {
    if (!query || query.length < 1) return [];

    const cacheKey = `geo_${query.toLowerCase()}`;
    const cached = CACHE.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION * 5) { // Cache longer for geo
        return cached.data;
    }

    if (!API_KEY) {
        // Mock suggestions
        return [
            { name: "London", country: "GB", state: "England" },
            { name: "London", country: "CA", state: "Ontario" },
            { name: "Long Beach", country: "US", state: "California" },
            { name: "New York", country: "US", state: "NY" },
            { name: "Tokyo", country: "JP", state: "" }
        ].filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
    }

    try {
        const response = await axios.get(`https://api.openweathermap.org/geo/1.0/direct`, {
            params: {
                q: query,
                limit: 5,
                appid: API_KEY
            }
        });
        CACHE.set(cacheKey, { data: response.data, timestamp: Date.now() });
        return response.data;
    } catch (error) {
        console.error("Geo API Error", error);
        return [];
    }
};
