import { Router } from 'express';
import {
  getAdminDashboard, getUsers, updateUser, deleteUser,
  getSystemLogs, getAIUsageStats,
} from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.get('/dashboard', authenticate, authorize(UserRole.ADMIN), getAdminDashboard);
router.get('/users', authenticate, authorize(UserRole.ADMIN), getUsers);
router.put('/users/:id', authenticate, authorize(UserRole.ADMIN), updateUser);
router.delete('/users/:id', authenticate, authorize(UserRole.ADMIN), deleteUser);
router.get('/logs', authenticate, authorize(UserRole.ADMIN), getSystemLogs);
router.get('/ai-stats', authenticate, authorize(UserRole.ADMIN), getAIUsageStats);

export default router;
