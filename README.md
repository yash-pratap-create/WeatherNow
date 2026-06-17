# WeatherNow 🌤

WeatherNow is a real-time weather web app built with React + Vite. It features a celestial space theme with a canvas-based twinkling starfield, shooting stars, and a centered 3D Earth. The interface uses premium glassmorphic styling, interactive 3D card tilt, and a cohesive neon cyan and sky blue color palette for maximum visual appeal.

## Features
- 🔍 Search any city worldwide
- 🌡️ Temperature in °C or °F (toggle)
- 💧 Humidity, wind speed, pressure, visibility
- 🌅 Sunrise & sunset times
- 🎨 Dynamic card gradient based on weather condition
- 🌐 Country flag emoji
- 📱 Fully responsive

## Setup

### 1. Get a Free API Key
Sign up at [OpenWeatherMap](https://openweathermap.org/api) and grab your free API key.

### 2. Configure the API Key
Create a `.env` file in the project root:
```
VITE_WEATHER_API_KEY=your_api_key_here
```

### 3. Run the App
```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## Tech Stack
- React 18
- Vite 6
- OpenWeatherMap API
- HTML5 Canvas (twinkling starfield)
- Vanilla CSS with glassmorphism design
