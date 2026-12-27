import { Router } from 'express'
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from '../controllers/applicationController.js'
import authenticate from '../middleware/authMiddleware.js'

const router = Router()

router.use(authenticate)
router.route('/').get(listApplications).post(createApplication)
router.route('/:id').get(getApplication).put(updateApplication).delete(deleteApplication)

export default router