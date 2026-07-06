import { Router } from 'express';
import { createJob, getJobs, getJobById, updateJob, deleteJob, getJobCategories } from '../controllers/jobController';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.get('/', optionalAuth, getJobs);
router.get('/categories', getJobCategories);
router.get('/:id', getJobById);

router.post('/', authenticate, authorize(UserRole.HR, UserRole.ADMIN), createJob);
router.put('/:id', authenticate, authorize(UserRole.HR, UserRole.ADMIN), updateJob);
router.delete('/:id', authenticate, authorize(UserRole.HR, UserRole.ADMIN), deleteJob);

export default router;
