import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/User.js'

const authenticate = async (req, res, next) => {
  const authorization = req.headers.authorization
  const [scheme, token] = authorization?.split(' ') ?? []

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication token is required.' })
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Authentication is not configured.' })
  }

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    return res.status(401).json({ message: 'Authentication token is invalid or expired.' })
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.userId !== 'string' ||
    !mongoose.isObjectIdOrHexString(payload.userId)
  ) {
    return res.status(401).json({ message: 'Authentication token is invalid or expired.' })
  }

  const user = await User.findById(payload.userId).select('_id name email')
  if (!user) {
    return res.status(401).json({ message: 'The account for this token no longer exists.' })
  }

  req.user = user
  return next()
}

export default authenticate