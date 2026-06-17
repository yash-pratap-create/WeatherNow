import { useState, useCallback, useEffect } from 'react'
import SearchBar from './components/SearchBar'
import WeatherCard from './components/WeatherCard'
import LoadingSpinner from './components/LoadingSpinner'
import ErrorMessage from './components/ErrorMessage'
import StarrySky from './components/StarrySky'
import earthImg from './assets/earth_3d.png'
import './App.css'

const OWM_API = 'https://api.openweathermap.org/data/2.5/weather'
const GEO_API = 'https://api.openweathermap.org/geo/1.0/direct'

function getApiKey() {
  const key = import.meta.env.VITE_WEATHER_API_KEY
  if (!key || key === 'your_api_key_here' || key.trim() === '') {
    throw new Error('OpenWeatherMap API Key is missing. Please add VITE_WEATHER_API_KEY to your .env file.')
  }
  return key
}

// Validate that the query resolves to a city, not a state/country
async function validateCity(query) {
  const apiKey = getApiKey()
  // Extract just the city part (before any comma)
  const cityPart = query.split(',')[0].trim().toLowerCase()

  const res = await fetch(`${GEO_API}?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`)
  if (!res.ok) return { valid: false, reason: 'geocoding_error' }

  const results = await res.json()
  if (!Array.isArray(results) || results.length === 0) {
    return { valid: false, reason: 'not_found' }
  }

  // Check if top result's name matches the query (city match)
  const top = results[0]
  const nameMatch = top.name.toLowerCase().startsWith(cityPart) || cityPart.startsWith(top.name.toLowerCase())

  if (!nameMatch) {
    // The query resolved to something but the city name doesn't match
    // This means user likely searched a state/region
    return { valid: false, reason: 'state_or_region', resolved: top.name }
  }

  return { valid: true, geoResult: top }
}

async function getWeatherData(query, unit) {
  const apiKey = getApiKey()
  const url = `${OWM_API}?q=${encodeURIComponent(query)}&units=${unit}&appid=${apiKey}`

  let res
  try {
    res = await fetch(url)
  } catch (err) {
    throw new Error('Network error. Please check your internet connection.', { cause: err })
  }

  if (res.status === 401) throw new Error('Invalid OpenWeatherMap API Key. Please verify VITE_WEATHER_API_KEY in your .env file.')
  if (res.status === 404) throw new Error(`"${query}" not found. Please search for a city name.`)
  if (!res.ok)            throw new Error('Failed to fetch weather data. Please try again.')

  return await res.json()
}

const QUICK_CITIES = ['Mumbai', 'London', 'Tokyo', 'New York', 'Paris', 'Dubai', 'Sydney']

function App() {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [unit,    setUnit]    = useState('metric')

  const goHome = () => {
    setWeather(null)
    setError(null)
  }

  const fetchWeather = useCallback(async (city) => {
    if (!city.trim()) return
    setLoading(true)
    setError(null)
    setWeather(null)
    try {
      // Step 1: Validate it's a city, not a state/country
      const validation = await validateCity(city)
      if (!validation.valid) {
        if (validation.reason === 'not_found') {
          throw new Error(`No city found for "${city}". Try a different spelling.`)
        } else if (validation.reason === 'state_or_region') {
          throw new Error(`"${city.split(',')[0].trim()}" appears to be a state or region, not a city. Please search for a specific city.`)
        } else {
          throw new Error('Could not validate location. Please try again.')
        }
      }
      // Step 2: Fetch weather
      const data = await getWeatherData(city, unit)
      setWeather(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [unit])

  const toggleUnit = async () => {
    const newUnit = unit === 'metric' ? 'imperial' : 'metric'
    setUnit(newUnit)
    if (weather) {
      setLoading(true)
      setError(null)
      try {
        const data = await getWeatherData(weather.name, newUnit)
        setWeather(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
  }

  const loadRandom = () => {
    const city = QUICK_CITIES[Math.floor(Math.random() * QUICK_CITIES.length)]
    fetchWeather(city)
  }

  const showingResult = (weather || error) && !loading

  return (
    <div className="app">
      <StarrySky />
      <div className="bg-overlay" />
      <div className="perspective-grid" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* 3D Centered Earth */}
      <div className="earth-3d-wrap">
        <div className="earth-3d-sphere" style={{ backgroundImage: `url(${earthImg})` }} />
        <div className="earth-3d-glow" />
      </div>

      <div className="content">

        {/* Header */}
        <header className="app-header">
          <div className="logo-wrap">
            <span className="logo-icon">🌤</span>
            <h1 className="app-title">WeatherNow</h1>
          </div>
          <p className="app-subtitle">Real-time weather for any city on Earth</p>
        </header>

        {/* Search + Unit Toggle */}
        <div className="controls-row">
          {/* Back button — only when result is showing */}
          {showingResult && (
            <button
              id="back-btn"
              className="back-btn"
              onClick={goHome}
              title="Back to home"
              aria-label="Back to home"
            >
              ←
            </button>
          )}
          <SearchBar onSearch={fetchWeather} loading={loading} />
          <button
            id="unit-toggle-btn"
            className={`unit-toggle ${unit === 'imperial' ? 'active' : ''}`}
            onClick={toggleUnit}
            title="Toggle temperature unit"
          >
            °{unit === 'metric' ? 'F' : 'C'}
          </button>
        </div>

        {/* Main */}
        <main className="main-content">
          {loading && <LoadingSpinner />}
          {error && !loading && <ErrorMessage message={error} />}
          {weather && !loading && !error && (
            <WeatherCard data={weather} unit={unit} />
          )}
          {!weather && !loading && !error && (
            <div className="empty-state">
              <p>Search for any city</p>
              <span>Get live temperature, humidity, wind speed &amp; more</span>
              <div className="demo-cities">
                {QUICK_CITIES.map(city => (
                  <button key={city} className="city-chip" onClick={() => fetchWeather(city)}>
                    {city}
                  </button>
                ))}
              </div>
              <button className="demo-btn" onClick={loadRandom}>
                ✨ Try a Random City
              </button>
            </div>
          )}
        </main>

        <footer className="app-footer">
          <p>Weather data and Geocoding by <a href="https://openweathermap.org" target="_blank" rel="noopener noreferrer">OpenWeatherMap</a></p>
        </footer>
      </div>
    </div>
  )
}

export default App
