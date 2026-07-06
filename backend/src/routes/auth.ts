import { Router } from 'express';
import { register, login, getMe, updateProfile, changePassword, refreshTokenHandler } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { body } from 'express-validator';

const router = Router();

router.post('/register', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('first_name').notEmpty().withMessage('First name required'),
  body('last_name').notEmpty().withMessage('Last name required'),
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
], login);

router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.post('/refresh-token', refreshTokenHandler);

export default router;
