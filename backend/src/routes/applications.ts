import { Router } from 'express';
import { applyForJob, getMyApplications, getApplicationById, withdrawApplication } from '../controllers/applicationController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.post('/', authenticate, authorize(UserRole.CANDIDATE), applyForJob);
router.get('/', authenticate, authorize(UserRole.CANDIDATE), getMyApplications);
router.get('/:id', authenticate, getApplicationById);
router.post('/:id/withdraw', authenticate, authorize(UserRole.CANDIDATE), withdrawApplication);

export default router;
