import { Router } from 'express';
import {
  getHRDashboard, getJobApplications, updateApplicationStatus,
  getCompanyProfile, updateCompanyProfile, getAIRankedCandidates,
} from '../controllers/hrController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.get('/dashboard', authenticate, authorize(UserRole.HR), getHRDashboard);
router.get('/company', authenticate, authorize(UserRole.HR), getCompanyProfile);
router.put('/company', authenticate, authorize(UserRole.HR), updateCompanyProfile);
router.get('/applications/:jobId', authenticate, authorize(UserRole.HR), getJobApplications);
router.put('/applications/:id/status', authenticate, authorize(UserRole.HR), updateApplicationStatus);
router.get('/ranking/:jobId', authenticate, authorize(UserRole.HR), getAIRankedCandidates);

export default router;
