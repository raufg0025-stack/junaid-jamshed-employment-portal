import { Router } from 'express';
import {
  getDashboard, updateCandidateProfile, uploadResume,
  getResumes, deleteResume, setPrimaryResume,
} from '../controllers/candidateController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../types';
import { uploadResume as uploadMiddleware } from '../middleware/upload';

const router = Router();

router.get('/dashboard', authenticate, authorize(UserRole.CANDIDATE), getDashboard);
router.put('/profile', authenticate, authorize(UserRole.CANDIDATE), updateCandidateProfile);
router.post('/resume', authenticate, authorize(UserRole.CANDIDATE), uploadMiddleware, uploadResume);
router.get('/resumes', authenticate, authorize(UserRole.CANDIDATE), getResumes);
router.delete('/resume/:id', authenticate, authorize(UserRole.CANDIDATE), deleteResume);
router.put('/resume/:id/primary', authenticate, authorize(UserRole.CANDIDATE), setPrimaryResume);

export default router;
