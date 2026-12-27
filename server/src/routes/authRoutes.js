import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { getProfile, login, register } from '../controllers/authController.js'
import authenticate from '../middleware/authMiddleware.js'

const router = Router()
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
})

router.post('/register', register)
router.post('/login', loginLimiter, login)
router.get('/profile', authenticate, getProfile)

export default router