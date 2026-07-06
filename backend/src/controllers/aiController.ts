import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import {
  analyzeResumeForJob,
  generateInterviewQuestions,
  getJobRecommendations,
  getCareerAdvice,
  analyzeSkillGap,
} from '../services/aiService';

export const analyzeResume = async (req: AuthRequest, res: Response) => {
  try {
    const { resume_id, job_id } = req.body;

    const resume = await query('SELECT * FROM resumes WHERE id = $1', [resume_id]);
    if (resume.rows.length === 0) {
      return res.status(404).json({ error: 'Resume not found.' });
    }

    const job = await query('SELECT * FROM jobs WHERE id = $1', [job_id]);
    if (job.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    const analysis = await analyzeResumeForJob(
      resume.rows[0].parsed_content || '',
      job.rows[0]
    );

    if (!analysis) {
      return res.status(500).json({ error: 'AI analysis failed.' });
    }

    // Cache the analysis
    await query(
      `INSERT INTO ai_analysis_cache (resume_id, job_id, analysis_type, result, confidence_score)
       VALUES ($1, $2, $3, $4, $5)`,
      [resume_id, job_id, 'resume_job_match', JSON.stringify(analysis), analysis.matchScore / 100]
    );

    res.json({ analysis });
  } catch (error: any) {
    console.error('AI analysis error:', error);
    res.status(500).json({ error: 'AI analysis failed.' });
  }
};

export const getInterviewQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const { job_id, candidate_id } = req.body;

    const job = await query('SELECT title, description, required_skills FROM jobs WHERE id = $1', [job_id]);
    if (job.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    let resumeContent = '';
    if (candidate_id) {
      const resume = await query(
        'SELECT parsed_content FROM resumes WHERE candidate_id = $1 AND is_primary = true LIMIT 1',
        [candidate_id]
      );
      if (resume.rows.length > 0) {
        resumeContent = resume.rows[0].parsed_content || '';
      }
    }

    const questions = await generateInterviewQuestions(job.rows[0], resumeContent);
    res.json({ questions });
  } catch (error: any) {
    console.error('Interview questions error:', error);
    res.status(500).json({ error: 'Failed to generate interview questions.' });
  }
};

export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    const candidateResult = await query(
      'SELECT * FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );

    if (candidateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Candidate profile not found.' });
    }

    const profile = candidateResult.rows[0];

    // Check cache first
    const cached = await query(
      `SELECT jr.*, j.title, j.location, j.job_type, j.salary_min, j.salary_max,
              j.required_skills, j.description, cp.company_name, cp.logo_url
       FROM job_recommendations jr
       JOIN jobs j ON jr.job_id = j.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       WHERE jr.candidate_id = $1 AND j.status = 'active'
       ORDER BY jr.match_score DESC
       LIMIT 10`,
      [profile.id]
    );

    if (cached.rows.length > 0) {
      return res.json({ recommendations: cached.rows, source: 'cache' });
    }

    // Generate AI recommendations
    const activeJobs = await query(
      `SELECT j.*, cp.company_name
       FROM jobs j
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       WHERE j.status = 'active'
       AND j.id NOT IN (SELECT job_id FROM applications WHERE candidate_id = $1)
       ORDER BY j.created_at DESC`,
      [profile.id]
    );

    if (activeJobs.rows.length === 0) {
      return res.json({ recommendations: [], source: 'ai' });
    }

    const resume = await query(
      'SELECT parsed_content, extracted_skills FROM resumes WHERE candidate_id = $1 AND is_primary = true LIMIT 1',
      [profile.id]
    );

    const recommendations = await getJobRecommendations(profile, resume.rows[0] || null, activeJobs.rows);

    // Cache recommendations
    if (recommendations && recommendations.length > 0) {
      const values = recommendations.map((r: any) =>
        `('${profile.id}', '${r.jobId}', ${r.matchScore}, '${JSON.stringify(r.reasons).replace(/'/g, "''")}')`
      ).join(',');

      await query(
        `INSERT INTO job_recommendations (candidate_id, job_id, match_score, match_reasons)
         VALUES ${values}
         ON CONFLICT (candidate_id, job_id) DO NOTHING`
      );
    }

    res.json({ recommendations: recommendations || [], source: 'ai' });
  } catch (error: any) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations.' });
  }
};

export const getSkillGap = async (req: AuthRequest, res: Response) => {
  try {
    const { job_id } = req.params;
    const candidateResult = await query(
      'SELECT id, skills FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );

    const job = await query('SELECT required_skills, preferred_skills FROM jobs WHERE id = $1', [job_id]);

    if (candidateResult.rows.length === 0 || job.rows.length === 0) {
      return res.status(404).json({ error: 'Profile or job not found.' });
    }

    const skillGap = analyzeSkillGap(
      candidateResult.rows[0].skills || [],
      job.rows[0].required_skills || [],
      job.rows[0].preferred_skills || []
    );

    res.json({ skillGap });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to analyze skill gap.' });
  }
};

export const chatWithAI = async (req: AuthRequest, res: Response) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const reply = await getCareerAdvice(message, context || {});
    res.json({ reply });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'AI chat failed.' });
  }
};

export const getATSInsights = async (req: AuthRequest, res: Response) => {
  try {
    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );

    const resumes = await query(
      `SELECT r.*,
              (SELECT json_agg(json_build_object(
                'job_title', j.title,
                'company', cp.company_name,
                'match_score', a.ai_match_score
              )) FROM applications a
              JOIN jobs j ON a.job_id = j.id
              LEFT JOIN company_profiles cp ON j.company_id = cp.id
              WHERE a.resume_id = r.id) as application_insights
       FROM resumes r
       WHERE r.candidate_id = $1
       ORDER BY r.uploaded_at DESC`,
      [candidateResult.rows[0].id]
    );

    res.json({ resumes: resumes.rows });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to get ATS insights.' });
  }
};
