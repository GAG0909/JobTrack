export const apiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error.response?.data?.message || (error.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection.' : fallback)
