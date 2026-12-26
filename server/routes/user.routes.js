import { Router } from 'express';
import {
  changePassword,
  getProfile,
  updateProfile,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  validateChangePassword,
  validateProfileUpdate,
} from '../utils/validators.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', validateBody(validateProfileUpdate), updateProfile);
router.put('/change-password', validateBody(validateChangePassword), changePassword);

export default router;
