const dateKey = (value) => {
  if (!value) return ''
  return typeof value === 'string' ? value.slice(0, 10) : ''
}

export const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const toInputDate = dateKey

export const formatDateOnly = (value, options = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  const key = dateKey(value)
  if (!key) return '—'
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(date)
}
