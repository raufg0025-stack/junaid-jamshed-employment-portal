import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { paginateResponse } from '../utils/helpers';
import { analyzeResumeForJob } from '../services/aiService';

export const applyForJob = async (req: AuthRequest, res: Response) => {
  try {
    const { job_id, cover_letter, resume_id } = req.body;

    // Check if job exists and is active
    const jobResult = await query(
      'SELECT id, title, required_skills, status FROM jobs WHERE id = $1',
      [job_id]
    );
    if (jobResult.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }
    if (jobResult.rows[0].status !== 'active') {
      return res.status(400).json({ error: 'Job is no longer accepting applications.' });
    }

    // Get candidate profile
    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    if (candidateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Complete your candidate profile first.' });
    }
    const candidateId = candidateResult.rows[0].id;

    // Check for duplicate application
    const existingApp = await query(
      'SELECT id, status FROM applications WHERE job_id = $1 AND candidate_id = $2',
      [job_id, candidateId]
    );
    if (existingApp.rows.length > 0) {
      if (existingApp.rows[0].status !== 'withdrawn') {
        return res.status(409).json({ error: 'You have already applied for this job.' });
      }
    }

    // Get resume for AI analysis
    let resumeData = null;
    if (resume_id) {
      const resumeResult = await query(
        'SELECT * FROM resumes WHERE id = $1 AND candidate_id = $2',
        [resume_id, candidateId]
      );
      if (resumeResult.rows.length > 0) {
        resumeData = resumeResult.rows[0];
      }
    } else {
      // Get primary resume
      const primaryResume = await query(
        'SELECT * FROM resumes WHERE candidate_id = $1 AND is_primary = true LIMIT 1',
        [candidateId]
      );
      if (primaryResume.rows.length > 0) {
        resumeData = primaryResume.rows[0];
      }
    }

    // AI Analysis of resume vs job
    let aiAnalysis = null;
    if (resumeData && resumeData.parsed_content) {
      try {
        aiAnalysis = await analyzeResumeForJob(
          resumeData.parsed_content,
          {
            title: jobResult.rows[0].title,
            required_skills: jobResult.rows[0].required_skills,
          }
        );
      } catch (aiError) {
        console.error('AI analysis error:', aiError);
      }
    }

    // Create or update application
    let result;
    if (existingApp.rows.length > 0 && existingApp.rows[0].status === 'withdrawn') {
      result = await query(
        `UPDATE applications SET status = 'applied', cover_letter = COALESCE($1, cover_letter),
         resume_id = COALESCE($2, resume_id), ai_match_score = $3, ai_analysis = $4,
         skill_match_percentage = $5, experience_match_percentage = $6,
         education_match_percentage = $7, is_duplicate = false, applied_at = NOW()
         WHERE id = $8
         RETURNING *`,
        [cover_letter, resume_id,
         aiAnalysis?.matchScore || 0, aiAnalysis ? JSON.stringify(aiAnalysis) : null,
         aiAnalysis?.skillMatch || 0, aiAnalysis?.experienceMatch || 0,
         aiAnalysis?.educationMatch || 0,
         existingApp.rows[0].id]
      );
    } else {
      result = await query(
        `INSERT INTO applications (
          job_id, candidate_id, resume_id, cover_letter, ai_match_score,
          ai_analysis, skill_match_percentage, experience_match_percentage,
          education_match_percentage
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [job_id, candidateId, resume_id, cover_letter,
         aiAnalysis?.matchScore || 0, aiAnalysis ? JSON.stringify(aiAnalysis) : null,
         aiAnalysis?.skillMatch || 0, aiAnalysis?.experienceMatch || 0,
         aiAnalysis?.educationMatch || 0]
      );
    }

    // Create notification for HR
    await query(
      `INSERT INTO notifications (user_id, type, title, message, data)
       SELECT j.hr_id, 'new_application', 'New Application Received',
        $1 || ' applied for ' || j.title,
        jsonb_build_object('application_id', $2, 'job_id', j.id, 'job_title', j.title)
       FROM jobs j WHERE j.id = $3`,
      [req.user!.first_name + ' ' + req.user!.last_name, result.rows[0].id, job_id]
    );

    res.status(201).json({ message: 'Application submitted.', application: result.rows[0] });
  } catch (error: any) {
    console.error('Apply for job error:', error);
    res.status(500).json({ error: 'Failed to submit application.' });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const { status } = req.query;

    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    if (candidateResult.rows.length === 0) {
      return res.status(400).json({ error: 'Candidate profile not found.' });
    }

    let whereClause = 'WHERE a.candidate_id = $1';
    const params: any[] = [candidateResult.rows[0].id];
    let paramIndex = 2;

    if (status) {
      whereClause += ` AND a.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    const countResult = await query(
      `SELECT COUNT(*) FROM applications a ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT a.*, j.title as job_title, j.location as job_location,
              j.job_type, j.salary_min, j.salary_max, cp.company_name,
              j.status as job_status,
              (SELECT row_to_json(sh) FROM (
                SELECT * FROM application_status_history
                WHERE application_id = a.id
                ORDER BY created_at DESC
              ) sh) as status_history
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       ${whereClause}
       ORDER BY a.applied_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json(paginateResponse(result.rows, total, page, limit));
  } catch (error: any) {
    console.error('Get my applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications.' });
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT a.*, j.title as job_title, j.description as job_description,
              j.location as job_location, j.job_type, j.salary_min, j.salary_max,
              j.required_skills, j.experience_required, j.education_required,
              cp.company_name, cp.logo_url, cp.location as company_location,
              r.original_filename, r.ats_score, r.extracted_skills,
              u.first_name, u.last_name, u.email, u.phone,
              (SELECT json_agg(sh ORDER BY sh.created_at DESC)
               FROM application_status_history sh
               WHERE sh.application_id = a.id) as status_history
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       LEFT JOIN resumes r ON a.resume_id = r.id
       LEFT JOIN candidate_profiles cp2 ON a.candidate_id = cp2.id
       LEFT JOIN users u ON cp2.user_id = u.id
       WHERE a.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    res.json({ application: result.rows[0] });
  } catch (error: any) {
    console.error('Get application error:', error);
    res.status(500).json({ error: 'Failed to fetch application.' });
  }
};

export const withdrawApplication = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );

    const result = await query(
      `UPDATE applications SET status = 'withdrawn'
       WHERE id = $1 AND candidate_id = $2 AND status NOT IN ('selected', 'rejected')
       RETURNING *`,
      [id, candidateResult.rows[0]?.id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Cannot withdraw application at current status.' });
    }

    res.json({ message: 'Application withdrawn.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to withdraw application.' });
  }
};
