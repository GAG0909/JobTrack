import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import jwt from 'jsonwebtoken'
import User from '../src/models/User.js'

process.env.JWT_SECRET = 'jobtrack-test-secret'
const { default: app } = await import('../src/app.js')
const { validateApplicationInput } = await import('../src/controllers/applicationController.js')

let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

const request = (path, options) => fetch(`${baseUrl}${path}`, options)
const jsonRequest = (path, body, headers = {}) =>
  request(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })

test('adds Helmet security headers', async () => {
  const response = await request('/api/health')
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  assert.ok(response.headers.get('content-security-policy'))
})

test('rate limits login without throttling other auth routes', async () => {
  const tooLongPassword = 'p'.repeat(129)
  const invalidPasswordResponse = await jsonRequest('/api/auth/login', {
    email: 'test@example.com',
    password: tooLongPassword,
  })
  assert.equal(invalidPasswordResponse.status, 401)
  assert.deepEqual(await invalidPasswordResponse.json(), {
    message: 'Email or password is incorrect.',
  })

  for (let attempt = 0; attempt < 9; attempt += 1) {
    const response = await jsonRequest('/api/auth/login', {})
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { message: 'Email and password are required.' })
  }

  const limitedResponse = await jsonRequest('/api/auth/login', {})
  assert.equal(limitedResponse.status, 429)
  assert.deepEqual(await limitedResponse.json(), {
    message: 'Too many login attempts. Please try again later.',
  })

  const registrationResponse = await jsonRequest('/api/auth/register', {
    name: 'Test',
    email: 'test@example.com',
    password: 'short',
  })
  assert.equal(registrationResponse.status, 400)
})

test('rejects unsupported JWT algorithms and tokens without a userId claim', async () => {
  const unsupportedAlgorithm = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, {
    algorithm: 'HS512',
  })
  const missingUserId = jwt.sign({ subject: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
  })
  const invalidUserId = jwt.sign({ userId: 'not-an-object-id' }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
  })

  for (const token of [unsupportedAlgorithm, missingUserId, invalidUserId]) {
    const response = await request('/api/auth/profile', {
      headers: { authorization: `Bearer ${token}` },
    })
    assert.equal(response.status, 401)
    assert.deepEqual(await response.json(), {
      message: 'Authentication token is invalid or expired.',
    })
  }
})

test('preserves the profile response for a valid JWT', async () => {
  const originalFindById = User.findById
  const user = { _id: '507f1f77bcf86cd799439011', name: 'Test User', email: 'test@example.com' }
  User.findById = () => ({ select: async () => user })

  try {
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '7d',
    })
    const response = await request('/api/auth/profile', {
      headers: { authorization: `Bearer ${token}` },
    })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { user: { id: user._id, name: user.name, email: user.email } })
  } finally {
    User.findById = originalFindById
  }
})

test('enforces password limits in the user model', async () => {
  const shortPassword = new User({ name: 'Test', email: 'short@example.com', password: 'short' })
  const tooLongPassword = new User({
    name: 'Test',
    email: 'long@example.com',
    password: 'p'.repeat(129),
  })

  await assert.rejects(shortPassword.validate(), { name: 'ValidationError' })
  await assert.rejects(tooLongPassword.validate(), { name: 'ValidationError' })
})

test('rejects invalid application dates and URLs while accepting valid inputs', () => {
  assert.throws(
    () => validateApplicationInput({ applicationDate: '2024-02-30' }, true),
    /applicationDate must be a valid date/,
  )
  assert.throws(
    () => validateApplicationInput({ interviewDate: 1704067200000 }, true),
    /interviewDate must be a valid date/,
  )
  assert.throws(
    () => validateApplicationInput({ jobLink: 'javascript:alert(1)' }, true),
    /Job link must be a valid HTTP or HTTPS URL/,
  )
  assert.throws(
    () => validateApplicationInput({ jobLink: 'https://user:pass@example.com/job' }, true),
    /Job link must be a valid HTTP or HTTPS URL/,
  )

  assert.equal(
    validateApplicationInput({ applicationDate: '2024-02-29', jobLink: 'https://example.com/job' }, true)
      .applicationDate.toISOString(),
    '2024-02-29T00:00:00.000Z',
  )
})

test('validates application IDs before querying MongoDB', async () => {
  const originalFindById = User.findById
  User.findById = () => ({
    select: async () => ({ _id: '507f1f77bcf86cd799439011', name: 'Test User', email: 'test@example.com' }),
  })

  try {
    const token = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, {
      algorithm: 'HS256',
    })
    const response = await request('/api/applications/not-an-object-id', {
      headers: { authorization: `Bearer ${token}` },
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { message: 'Application ID is invalid.' })
  } finally {
    User.findById = originalFindById
  }
})

test('uses the existing message envelope for malformed JSON and not-found errors', async () => {
  const invalidJsonResponse = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{',
  })
  assert.equal(invalidJsonResponse.status, 400)
  assert.deepEqual(await invalidJsonResponse.json(), {
    message: 'Request body must contain valid JSON.',
  })

  const notFoundResponse = await request('/missing-route')
  assert.equal(notFoundResponse.status, 404)
  assert.deepEqual(await notFoundResponse.json(), { message: 'Route not found: GET /missing-route' })
})
