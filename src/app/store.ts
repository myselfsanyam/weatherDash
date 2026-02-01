import { configureStore } from '@reduxjs/toolkit';
import weatherReducer from '../features/weather/weatherSlice';
import settingsReducer from '../features/settings/settingsSlice';
import authReducer from '../features/auth/authSlice';

// Load settings from localStorage
const loadState = () => {
    try {
        const serializedState = localStorage.getItem('weatherApp_settings');
        if (serializedState === null) {
            return undefined;
        }
        return JSON.parse(serializedState);
    } catch (err) {
        return undefined;
    }
};

const preloadedState = {
    settings: loadState(),
};

export const store = configureStore({
    reducer: {
        weather: weatherReducer,
        settings: settingsReducer,
        auth: authReducer,
    },
    preloadedState,
});

store.subscribe(() => {
    try {
        const settings = store.getState().settings;
        localStorage.setItem('weatherApp_settings', JSON.stringify(settings));
    } catch {
        // ignore write errors
    }
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
