import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../controllers/task.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { validateTaskCreate, validateTaskUpdate } from '../utils/validators.js';

const router = Router();

// Every task route requires a valid authenticated user.
router.use(protect);

router.post('/', validateBody(validateTaskCreate), createTask);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', validateBody(validateTaskUpdate), updateTask);
router.delete('/:id', deleteTask);

export default router;
