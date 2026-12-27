import mongoose from 'mongoose'
import JobApplication, {
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../models/JobApplication.js'

const editableFields = [
  'company',
  'jobTitle',
  'location',
  'jobType',
  'status',
  'applicationDate',
  'interviewDate',
  'jobLink',
  'notes',
]

const stringLimits = {
  company: 120,
  jobTitle: 120,
  location: 120,
  jobLink: 2048,
  notes: 5000,
}

const reject = (message) => {
  const error = new Error(message)
  error.statusCode = 400
  throw error
}

const parseDate = (value, field, allowEmpty = false) => {
  if (allowEmpty && (value === null || value === '')) return null
  if (typeof value !== 'string') reject(`${field} must be a valid date.`)
  const date = new Date(value)
  const datePart = value.slice(0, 10)
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const dateTime =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    )
  const calendarDate = new Date(`${datePart}T00:00:00.000Z`)
  const hasValidCalendarDate =
    !Number.isNaN(calendarDate.getTime()) && calendarDate.toISOString().slice(0, 10) === datePart

  if (
    Number.isNaN(date.getTime()) ||
    !hasValidCalendarDate ||
    (!dateOnly && !dateTime)
  ) {
    reject(`${field} must be a valid date.`)
  }
  return date
}

export const validateApplicationInput = (body, partial = false) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    reject('Request body must be a JSON object.')
  }

  const unknownFields = Object.keys(body).filter((field) => !editableFields.includes(field))
  if (unknownFields.length) reject(`Unsupported field: ${unknownFields[0]}.`)
  if (!partial && (!body.company || !body.jobTitle || !body.jobType)) {
    reject('Company, job title, and job type are required.')
  }
  if (partial && Object.keys(body).length === 0) reject('Provide at least one field to update.')

  const values = {}
  for (const [field, value] of Object.entries(body)) {
    if (['applicationDate', 'interviewDate'].includes(field)) {
      if (field === 'applicationDate' && value === null) reject('Application date cannot be empty.')
      values[field] = parseDate(value, field, field === 'interviewDate')
      continue
    }

    if (field === 'jobType') {
      if (!JOB_TYPES.includes(value)) reject(`Job type must be one of: ${JOB_TYPES.join(', ')}.`)
      values[field] = value
      continue
    }
    if (field === 'status') {
      if (!APPLICATION_STATUSES.includes(value)) {
        reject(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`)
      }
      values[field] = value
      continue
    }

    if (typeof value !== 'string') reject(`${field} must be a string.`)
    const trimmedValue = value.trim()
    if (stringLimits[field] && trimmedValue.length > stringLimits[field]) {
      reject(`${field} cannot exceed ${stringLimits[field]} characters.`)
    }
    if (!partial && ['company', 'jobTitle'].includes(field) && !trimmedValue) {
      reject(`${field} is required.`)
    }
    if (field === 'jobLink' && trimmedValue) {
      try {
        const url = new URL(trimmedValue)
        if (
          !['http:', 'https:'].includes(url.protocol) ||
          !url.hostname ||
          url.username ||
          url.password
        ) {
          reject('Job link must be a valid HTTP or HTTPS URL.')
        }
      } catch {
        reject('Job link must be a valid HTTP or HTTPS URL.')
      }
    }
    values[field] = trimmedValue
  }

  return values
}

const allowedSortFields = new Set(['applicationDate', 'interviewDate', 'company', 'createdAt'])

export const listApplications = async (req, res) => {
  const { q = '', status, sortBy = 'applicationDate', order = 'desc' } = req.query
  const page = Number(req.query.page ?? 1)
  const limit = Number(req.query.limit ?? 20)

  if (!Number.isInteger(page) || page < 1) reject('Page must be a positive integer.')
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    reject('Limit must be an integer between 1 and 100.')
  }
  if (!allowedSortFields.has(sortBy)) reject('Sort field is not supported.')
  if (!['asc', 'desc'].includes(order)) reject('Sort order must be asc or desc.')
  if (status && !APPLICATION_STATUSES.includes(status)) reject('Status filter is not supported.')
  if (typeof q !== 'string' || q.length > 100) reject('Search text must be 100 characters or fewer.')

  const filter = { userId: req.user._id }
  if (status) filter.status = status
  if (q.trim()) {
    const escapedSearch = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.$or = [
      { company: { $regex: escapedSearch, $options: 'i' } },
      { jobTitle: { $regex: escapedSearch, $options: 'i' } },
      { location: { $regex: escapedSearch, $options: 'i' } },
    ]
  }

  const [applications, total] = await Promise.all([
    JobApplication.find(filter)
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    JobApplication.countDocuments(filter),
  ])

  return res.status(200).json({
    applications,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

export const createApplication = async (req, res) => {
  const values = validateApplicationInput(req.body)
  const application = await JobApplication.create({ ...values, userId: req.user._id })
  return res.status(201).json({ application })
}

export const getApplication = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) reject('Application ID is invalid.')
  const application = await JobApplication.findOne({ _id: req.params.id, userId: req.user._id })
  if (!application) return res.status(404).json({ message: 'Application not found.' })
  return res.status(200).json({ application })
}

export const updateApplication = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) reject('Application ID is invalid.')
  const values = validateApplicationInput(req.body, true)
  const application = await JobApplication.findOne({ _id: req.params.id, userId: req.user._id })
  if (!application) return res.status(404).json({ message: 'Application not found.' })

  Object.assign(application, values)
  await application.save()
  return res.status(200).json({ application })
}

export const deleteApplication = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) reject('Application ID is invalid.')
  const application = await JobApplication.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  })
  if (!application) return res.status(404).json({ message: 'Application not found.' })
  return res.status(204).end()
}