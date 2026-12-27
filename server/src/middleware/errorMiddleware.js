export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error)

  let statusCode = Number.isInteger(error.statusCode || error.status)
    ? error.statusCode || error.status
    : 500
  let message = error.message || 'An unexpected server error occurred.'

  if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body must contain valid JSON.'
  } else if (error.name === 'ValidationError') {
    statusCode = 400
    message = error.message
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = 'Invalid value provided.'
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'An account with this email already exists.'
  }

  if (statusCode < 400 || statusCode > 599) statusCode = 500
  if (statusCode >= 500) {
    console.error(error)
    message = 'An unexpected server error occurred.'
  }

  return res.status(statusCode).json({ message })
}