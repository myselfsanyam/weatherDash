import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
    unit: 'celsius' | 'fahrenheit';
    theme: 'light' | 'dark';
    favorites: string[];
}

const initialState: SettingsState = {
    unit: 'celsius',
    theme: 'light',
    favorites: [],
};

export const settingsSlice = createSlice({
    name: 'settings',
    initialState,
    reducers: {
        toggleUnit: (state) => {
            state.unit = state.unit === 'celsius' ? 'fahrenheit' : 'celsius';
        },
        toggleTheme: (state) => {
            state.theme = state.theme === 'light' ? 'dark' : 'light';
        },
        addFavorite: (state, action: PayloadAction<string>) => {
            if (!state.favorites.includes(action.payload)) {
                state.favorites.push(action.payload);
            }
        },
        removeFavorite: (state, action: PayloadAction<string>) => {
            state.favorites = state.favorites.filter(city => city !== action.payload);
        },
        setFavorites: (state, action: PayloadAction<string[]>) => {
            state.favorites = action.payload;
        },
    },
});

export const { toggleUnit, toggleTheme, addFavorite, removeFavorite, setFavorites } = settingsSlice.actions;

export default settingsSlice.reducer;
