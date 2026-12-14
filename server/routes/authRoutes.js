import { Router } from 'express';
import { signup, login } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', loginLimiter, login);

export default router;