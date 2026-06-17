import { useState, useRef, useEffect, useCallback } from 'react'

const GEO_API = 'https://api.openweathermap.org/geo/1.0/direct'

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function SearchBar({ onSearch, loading }) {
  const [query, setQuery]           = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showDrop, setShowDrop]     = useState(false)
  const [activeIdx, setActiveIdx]   = useState(-1)
  const [fetching, setFetching]     = useState(false)
  const inputRef  = useRef(null)
  const dropRef   = useRef(null)
  const debouncedQuery = useDebounce(query, 300)

  // Fetch suggestions from OWM Geocoding API
  useEffect(() => {
    const q = debouncedQuery.trim()
    if (q.length < 2) { setSuggestions([]); setShowDrop(false); return }

    const apiKey = import.meta.env.VITE_WEATHER_API_KEY
    if (!apiKey) return

    let cancelled = false
    setFetching(true)
    fetch(`${GEO_API}?q=${encodeURIComponent(q)}&limit=6&appid=${apiKey}`)
      .then(r => r.json())
      .then(data => {
        if (cancelled) return
        // Filter: only keep entries where name matches query start (not state-only hits)
        const cities = (Array.isArray(data) ? data : []).filter(item =>
          item.name && item.name.toLowerCase().startsWith(q.toLowerCase().split(',')[0].trim())
        )
        setSuggestions(cities)
        setShowDrop(cities.length > 0)
        setActiveIdx(-1)
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setFetching(false) })

    return () => { cancelled = true }
  }, [debouncedQuery])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!dropRef.current?.contains(e.target) && !inputRef.current?.contains(e.target)) {
        setShowDrop(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    setShowDrop(false)
    onSearch(q)
  }

  const handleSelect = (city) => {
    const label = city.state
      ? `${city.name}, ${city.state}, ${city.country}`
      : `${city.name}, ${city.country}`
    setQuery(label)
    setShowDrop(false)
    onSearch(`${city.name},${city.country}`)
  }

  const handleKeyDown = (e) => {
    if (!showDrop || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(i - 1, -1))
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault()
      handleSelect(suggestions[activeIdx])
    } else if (e.key === 'Escape') {
      setShowDrop(false)
    }
  }

  const handleClear = () => {
    setQuery('')
    setSuggestions([])
    setShowDrop(false)
    inputRef.current?.focus()
  }

  return (
    <div className="search-bar-wrap">
      <form className="search-bar" onSubmit={handleSubmit} role="search" autoComplete="off">
        <div className="search-input-wrap">
          <span className="search-icon">{fetching ? '⏳' : '🔍'}</span>
          <input
            ref={inputRef}
            id="city-search"
            type="text"
            placeholder="Search city..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShowDrop(true) }}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowDrop(true)}
            disabled={loading}
            autoComplete="off"
            aria-label="City name"
            aria-autocomplete="list"
            aria-expanded={showDrop}
          />
          {query && (
            <button
              type="button"
              className="clear-btn"
              onClick={handleClear}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
        <button
          type="submit"
          className="search-btn"
          disabled={loading || !query.trim()}
        >
          {loading ? '...' : 'Search'}
        </button>
      </form>

      {/* Suggestions Dropdown */}
      {showDrop && suggestions.length > 0 && (
        <ul className="suggestions-drop" ref={dropRef} role="listbox">
          {suggestions.map((city, idx) => (
            <li
              key={`${city.name}-${city.lat}-${city.lon}`}
              className={`suggestion-item ${idx === activeIdx ? 'active' : ''}`}
              role="option"
              aria-selected={idx === activeIdx}
              onMouseDown={() => handleSelect(city)}
            >
              <span className="sug-icon">📍</span>
              <span className="sug-name">{city.name}</span>
              <span className="sug-region">
                {city.state ? `${city.state}, ` : ''}{city.country}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default SearchBar
