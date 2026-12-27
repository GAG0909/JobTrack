export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || error.status || 500
  let message = error.message || 'An unexpected server error occurred.'

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400
    message = error.message
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'An account with this email already exists.'
  }

  if (statusCode >= 500) {
    console.error(error)
    message = 'An unexpected server error occurred.'
  }

  res.status(statusCode).json({ message })
}