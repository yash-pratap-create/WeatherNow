function LoadingSpinner() {
  return (
    <div className="loading-container" role="status" aria-label="Loading weather data">
      <div className="spinner">
        <div className="spinner-ring" />
        <div className="spinner-ring" />
        <div className="spinner-ring" />
        <span className="spinner-icon">🌦</span>
      </div>
      <p className="loading-text">Fetching weather data...</p>
    </div>
  )
}

export default LoadingSpinner
