import { Router } from 'express';
import {
  analyzeResume, getInterviewQuestions, getRecommendations,
  getSkillGap, chatWithAI, getATSInsights,
} from '../controllers/aiController';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

router.post('/analyze', authenticate, authorize(UserRole.CANDIDATE, UserRole.HR), analyzeResume);
router.post('/interview-questions', authenticate, authorize(UserRole.HR), getInterviewQuestions);
router.get('/recommendations', authenticate, authorize(UserRole.CANDIDATE), getRecommendations);
router.get('/skill-gap/:job_id', authenticate, authorize(UserRole.CANDIDATE), getSkillGap);
router.post('/chat', optionalAuth, chatWithAI);
router.get('/ats-insights', authenticate, authorize(UserRole.CANDIDATE), getATSInsights);

export default router;
