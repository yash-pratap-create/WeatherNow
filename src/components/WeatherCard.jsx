// ── Basmilius animated SVG weather icons (via jsDelivr CDN) ──────────────────
const ICON_BASE = 'https://cdn.jsdelivr.net/npm/@bybas/weather-icons@2.0.0/production/fill/all'

const OWM_TO_BASMILIUS = {
  '01d': 'clear-day',
  '01n': 'clear-night',
  '02d': 'partly-cloudy-day',
  '02n': 'partly-cloudy-night',
  '03d': 'cloudy',
  '03n': 'partly-cloudy-night',   // was 'cloudy' — no moon shown at night
  '04d': 'overcast',
  '04n': 'overcast-night',
  '09d': 'drizzle',
  '09n': 'partly-cloudy-night-drizzle',
  '10d': 'rain',
  '10n': 'partly-cloudy-night-rain',
  '11d': 'thunderstorms-rain',
  '11n': 'thunderstorms-night-rain',
  '13d': 'snow',
  '13n': 'partly-cloudy-night-snow',
  '50d': 'mist',
  '50n': 'mist',
}

function getAnimatedIcon(owmIconCode) {
  const name = OWM_TO_BASMILIUS[owmIconCode] || 'not-available'
  return `${ICON_BASE}/${name}.svg`
}

// Fallback emoji (used only if SVG fails to load)
function getFallbackEmoji(id, isDaytime) {
  if (id >= 200 && id < 300) return '⛈️'
  if (id >= 300 && id < 400) return '🌦️'
  if (id >= 500 && id < 600) return '🌧️'
  if (id >= 600 && id < 700) return '❄️'
  if (id >= 700 && id < 800) return '🌫️'
  if (id === 800) return isDaytime ? '☀️' : '🌙'
  if (id === 801) return isDaytime ? '🌤️' : '🌙'
  if (id === 802) return isDaytime ? '⛅' : '☁️'
  if (id >= 803) return '☁️'
  return '🌈'
}

// Get background gradient based on condition
function getCardGradient(id, isDaytime) {
  if (id >= 200 && id < 300) return 'linear-gradient(135deg,rgba(26,26,46,0.86),rgba(22,33,62,0.86),rgba(74,14,143,0.86))'
  if (id >= 300 && id < 400) return 'linear-gradient(135deg,rgba(58,97,134,0.86),rgba(137,33,107,0.86))'
  if (id >= 500 && id < 600) return 'linear-gradient(135deg,rgba(30,60,114,0.86),rgba(42,82,152,0.86),rgba(30,60,114,0.86))'
  if (id >= 600 && id < 700) return 'linear-gradient(135deg,rgba(224,234,252,0.86),rgba(168,192,232,0.86),rgba(207,222,243,0.86))'
  if (id >= 700 && id < 800) return 'linear-gradient(135deg,rgba(62,62,94,0.86),rgba(92,92,122,0.86),rgba(62,62,94,0.86))'
  if (id === 800) return isDaytime
    ? 'linear-gradient(135deg,rgba(247,151,30,0.86),rgba(255,210,0,0.86),rgba(247,151,30,0.86))'
    : 'linear-gradient(135deg,rgba(15,12,41,0.86),rgba(48,43,99,0.86),rgba(36,36,62,0.86))'
  if (id === 801) return 'linear-gradient(135deg,rgba(240,147,251,0.86),rgba(106,133,182,0.86),rgba(186,200,224,0.86))'
  if (id >= 802) return 'linear-gradient(135deg,rgba(72,85,99,0.86),rgba(41,50,60,0.86),rgba(72,85,99,0.86))'
  return 'linear-gradient(135deg,rgba(102,126,234,0.86),rgba(118,75,162,0.86))'
}

function StatBadge({ icon, label, value }) {
  return (
    <div className="stat-badge">
      <span className="stat-icon">{icon}</span>
      <div className="stat-info">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
      </div>
    </div>
  )
}

import { useState, useRef, useCallback } from 'react'

function WeatherCard({ data, unit, isDemo }) {
  const {
    name,
    sys,
    main,
    weather,
    wind,
    visibility,
    timezone,
    dt,
  } = data

  const condition = weather[0]
  // Use OWM's own icon suffix ('d' = day, 'n' = night) — most reliable source
  const isDaytime = condition.icon ? condition.icon.endsWith('d') : true
  const tempUnit = unit === 'metric' ? '°C' : '°F'
  const speedUnit = unit === 'metric' ? 'm/s' : 'mph'

  const gradient = getCardGradient(condition.id, isDaytime)
  const animatedIconSrc = condition.icon ? getAnimatedIcon(condition.icon) : null
  const fallbackEmoji = getFallbackEmoji(condition.id, isDaytime)

  const formatTime = (unixTs) => {
    const d = new Date((unixTs + timezone) * 1000)
    return d.toUTCString().slice(17, 22)
  }

  const feelsLike = Math.round(main.feels_like)
  const tempMin = Math.round(main.temp_min)
  const tempMax = Math.round(main.temp_max)

  const conditionLabel = condition.id === 800 && !isDaytime
    ? 'Clear Night'
    : capitalize(condition.description)

  // ── 3D tilt on mouse move ──────────────────────────────────────────────
  const cardRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50 })
  const animFrameRef = useRef(null)

  const handleMouseMove = useCallback((e) => {
    cancelAnimationFrame(animFrameRef.current)
    animFrameRef.current = requestAnimationFrame(() => {
      const card = cardRef.current
      if (!card) return
      const rect = card.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const ry =  ((x / rect.width)  - 0.5) * 22
      const rx = -((y / rect.height) - 0.5) * 14
      setTilt({ rx, ry, sx: (x / rect.width) * 100, sy: (y / rect.height) * 100 })
    })
  }, [])

  const handleMouseLeave = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current)
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 50 })
  }, [])

  return (
    <div
      ref={cardRef}
      className="weather-card"
      style={{
        background: gradient,
        transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
        transition: tilt.rx === 0 && tilt.ry === 0
          ? 'transform 0.6s cubic-bezier(0.23,1,0.32,1)'
          : 'transform 0.08s ease-out',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* 3D shine overlay — follows mouse */}
      <div
        className="card-shine"
        style={{
          background: `radial-gradient(circle at ${tilt.sx}% ${tilt.sy}%, rgba(255,255,255,0.18) 0%, transparent 55%)`
        }}
      />
      {/* Glow orb */}
      <div className="card-glow" />

      {/* Demo badge */}
      {isDemo && (
        <div className="demo-badge">✦ Demo Data</div>
      )}

      {/* Top row */}
      <div className="card-top">
        <div className="location-info">
          <h2 className="city-name">
            {sys.country && (
              <img
                className="flag-img"
                src={`https://flagcdn.com/w40/${sys.country.toLowerCase()}.png`}
                srcSet={`https://flagcdn.com/w80/${sys.country.toLowerCase()}.png 2x`}
                alt={sys.country}
                title={sys.country}
              />
            )}
            {name}
          </h2>
          <p className="country">{sys.country} · {new Date(dt * 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' })}</p>
          <p className="local-time">
            🕐 Local time: {formatTime(dt)}
          </p>
        </div>

        {/* Main weather icon — animated SVG */}
        <div className="weather-icon-wrap">
          {animatedIconSrc ? (
            <img
              src={animatedIconSrc}
              alt={conditionLabel}
              className="weather-icon animated-weather-icon"
              onError={(e) => {
                // fallback to OWM PNG if SVG missing
                e.target.onerror = null
                e.target.src = `https://openweathermap.org/img/wn/${condition.icon}@4x.png`
                e.target.className = 'weather-icon'
              }}
            />
          ) : (
            <span className="weather-icon-emoji">{fallbackEmoji}</span>
          )}
        </div>
      </div>

      {/* Temperature */}
      <div className="temp-section">
        <div className="main-temp">
          <span className="temp-value">{Math.round(main.temp)}</span>
          <span className="temp-unit">{tempUnit}</span>
        </div>

        {/* Condition row — small animated icon + label */}
        <div className="condition-wrap">
          {animatedIconSrc ? (
            <img
              src={animatedIconSrc}
              alt={conditionLabel}
              className="condition-icon-img"
              onError={(e) => {
                e.target.onerror = null
                e.target.replaceWith(
                  Object.assign(document.createElement('span'), {
                    className: 'condition-emoji',
                    textContent: fallbackEmoji,
                  })
                )
              }}
            />
          ) : (
            <span className="condition-emoji">{fallbackEmoji}</span>
          )}
          <span className="condition-text">{conditionLabel}</span>
        </div>

        <p className="temp-range">
          <span>↑ {tempMax}{tempUnit}</span>
          <span className="separator">·</span>
          <span>↓ {tempMin}{tempUnit}</span>
          <span className="separator">·</span>
          <span>Feels like {feelsLike}{tempUnit}</span>
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatBadge icon="💧" label="Humidity" value={`${main.humidity}%`} />
        <StatBadge icon="🌬️" label="Wind" value={`${wind.speed} ${speedUnit}`} />
        <StatBadge icon="🌡️" label="Pressure" value={`${main.pressure} hPa`} />
        <StatBadge icon="👁️" label="Visibility" value={visibility != null ? `${(visibility / 1000).toFixed(1)} km` : 'N/A'} />
        <StatBadge icon="🌅" label="Sunrise" value={formatTime(sys.sunrise)} />
        <StatBadge icon="🌇" label="Sunset" value={formatTime(sys.sunset)} />
      </div>
    </div>
  )
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export default WeatherCard
