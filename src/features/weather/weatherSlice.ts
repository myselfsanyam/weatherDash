import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { WeatherData, ForecastData } from './weatherAPI';
import { fetchWeatherByCity, fetchForecastByCity } from './weatherAPI';

interface WeatherState {
    currentCity: string;
    searchResult: {
        weather: WeatherData | null;
        forecast: ForecastData | null;
    };
    favoritesWeather: WeatherData[];
    loading: boolean;
    error: string | null;
    lastUpdated: number | null;
}

const initialState: WeatherState = {
    currentCity: 'London',
    searchResult: { weather: null, forecast: null },
    favoritesWeather: [],
    loading: false,
    error: null,
    lastUpdated: null,
};

export const getWeather = createAsyncThunk(
    'weather/getWeather',
    async (city: string) => {
        // Fetch both current and forecast in parallel
        const weatherPromise = fetchWeatherByCity(city);
        const forecastPromise = fetchForecastByCity(city);

        const [weather, forecast] = await Promise.all([weatherPromise, forecastPromise]);
        return { weather, forecast };
    }
);

export const getFavoritesWeather = createAsyncThunk(
    'weather/getFavoritesWeather',
    async (cities: string[]) => {
        if (cities.length === 0) return [];
        const promises = cities.map(city => fetchWeatherByCity(city));
        return await Promise.all(promises);
    }
);

export const weatherSlice = createSlice({
    name: 'weather',
    initialState,
    reducers: {
        setCity: (state, action: PayloadAction<string>) => {
            state.currentCity = action.payload;
        },
        clearSearch: (state) => {
            state.searchResult = { weather: null, forecast: null };
            state.currentCity = '';
            state.error = null;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getWeather.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getWeather.fulfilled, (state, action) => {
                state.loading = false;
                state.searchResult = action.payload;
                state.lastUpdated = Date.now();
            })
            .addCase(getWeather.rejected, (state, action) => {
                state.loading = false;
                if (action.error.message?.includes('404')) {
                    state.error = 'Please enter a correct city name';
                } else {
                    state.error = action.error.message || 'Failed to fetch weather';
                }
            })
            .addCase(getFavoritesWeather.fulfilled, (state, action) => {
                state.favoritesWeather = action.payload;
            });
    },
});

export const { setCity, clearSearch, clearError } = weatherSlice.actions;

export default weatherSlice.reducer;
