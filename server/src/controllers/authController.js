import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const createToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is required to issue authentication tokens.')
    error.statusCode = 500
    throw error
  }

  return jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  })
}

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
})

export const register = async (req, res) => {
  const body = req.body ?? {}
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!name || name.length > 100) {
    return res.status(400).json({ message: 'Name is required and must be 100 characters or fewer.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address.' })
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' })
  }

  const existingUser = await User.exists({ email })
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }

  const user = await User.create({ name, email, password })
  return res.status(201).json({ token: createToken(user._id), user: publicUser(user) })
}

export const login = async (req, res) => {
  const body = req.body ?? {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' })
  }

  return res.status(200).json({ token: createToken(user._id), user: publicUser(user) })
}

export const getProfile = (req, res) => {
  return res.status(200).json({ user: publicUser(req.user) })
}