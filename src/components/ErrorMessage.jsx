function ErrorMessage({ message }) {
  return (
    <div className="error-container" role="alert">
      <div className="error-icon">⚠️</div>
      <div className="error-content">
        <h3>Oops! Something went wrong</h3>
        <p>{message}</p>
      </div>
    </div>
  )
}

export default ErrorMessage
