# WeatherDash 🌦️

A modern, responsive weather dashboard built with React, TypeScript, and Vite. Features real-time weather data, 5-day forecasts, advanced analytics, and cross-device favorites sync.

## ✨ Features
- **Real-time Weather**: Current conditions, dew point, visibility, and more.
- **Interactive Charts**: 48-hour outlook for temperature, wind, and precipitation.
- **Cloud Sync**: Log in with Google to sync your favorite cities across devices.
- **Responsive Design**: Optimized for all screens from desktop to mobile (360px+).
- **Dark Mode**: Sleek, eye-friendly interface for night usage.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18 or higher)
- An OpenWeatherMap API Key ([Get one here](https://home.openweathermap.org/api_keys))
- A Firebase Project ([Setup Guide](./FIREBASE_SETUP.md))

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/myselfsanyam/weatherDash.git

# Install dependencies
npm install
```

### 3. Environment Setup
1. Copy the template file:
   ```bash
   cp .env.example .env
   ```
   *(On Windows use `copy .env.example .env`)*
2. Open `.env` and add your API key. It should look like this:
   ```env
   VITE_WEATHER_API_KEY=your_api_key_here
   ```
3. Open `src/firebase/config.ts` and update with your Firebase project credentials. (See [Setup Guide](./FIREBASE_SETUP.md) for examples).

### 4. Run Development Server
```bash
npm run dev
```

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, TypeScript
- **State Management**: Redux Toolkit
- **Styling**: TailwindCSS
- **Backend/Auth**: Firebase (Authentication & Firestore)
- **Icons**: Lucide React
- **Charts**: Recharts
