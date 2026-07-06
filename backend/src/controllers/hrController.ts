import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { paginateResponse } from '../utils/helpers';
import { rankCandidates } from '../services/aiService';

export const getHRDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get company profile
    const company = await query(
      'SELECT * FROM company_profiles WHERE user_id = $1',
      [userId]
    );

    // Get active jobs
    const activeJobs = await query(
      `SELECT id, title, status, vacancies, created_at,
              (SELECT COUNT(*) FROM applications WHERE job_id = jobs.id) as total_applicants,
              (SELECT COUNT(*) FROM applications WHERE job_id = jobs.id AND status = 'applied') as new_applicants
       FROM jobs WHERE hr_id = $1 AND status = 'active'
       ORDER BY created_at DESC`,
      [userId]
    );

    // Get statistics
    const stats = await query(
      `SELECT
        COUNT(DISTINCT j.id) as total_jobs,
        COUNT(DISTINCT a.id) as total_applications,
        COUNT(DISTINCT CASE WHEN a.status = 'interview_scheduled' THEN a.id END) as upcoming_interviews,
        COUNT(DISTINCT CASE WHEN a.status = 'shortlisted' THEN a.id END) as shortlisted_candidates,
        COUNT(DISTINCT CASE WHEN a.status = 'selected' THEN a.id END) as selected_candidates
      FROM jobs j
      LEFT JOIN applications a ON j.id = a.job_id
      WHERE j.hr_id = $1`,
      [userId]
    );

    // Get recent applications
    const recentApplications = await query(
      `SELECT a.*, j.title as job_title, u.first_name, u.last_name, u.email
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN candidate_profiles cp ON a.candidate_id = cp.id
       JOIN users u ON cp.user_id = u.id
       WHERE j.hr_id = $1
       ORDER BY a.applied_at DESC
       LIMIT 10`,
      [userId]
    );

    res.json({
      company: company.rows[0] || null,
      statistics: stats.rows[0],
      activeJobs: activeJobs.rows,
      recentApplications: recentApplications.rows,
    });
  } catch (error: any) {
    console.error('HR dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard.' });
  }
};

export const getJobApplications = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const { status, search, sort } = req.query;

    // Verify job ownership
    const job = await query('SELECT id, hr_id, title FROM jobs WHERE id = $1', [jobId]);
    if (job.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }
    if (job.rows[0].hr_id !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    let whereClause = 'WHERE a.job_id = $1';
    const params: any[] = [jobId];
    let paramIndex = 2;

    if (status && status !== 'all') {
      whereClause += ` AND a.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (search) {
      whereClause += ` AND (u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    let orderBy = 'ORDER BY a.ai_match_score DESC, a.applied_at DESC';
    if (sort === 'date') orderBy = 'ORDER BY a.applied_at DESC';
    if (sort === 'name') orderBy = 'ORDER BY u.first_name ASC';
    if (sort === 'status') orderBy = 'ORDER BY a.status ASC';

    const countResult = await query(
      `SELECT COUNT(*) FROM applications a
       JOIN candidate_profiles cp ON a.candidate_id = cp.id
       JOIN users u ON cp.user_id = u.id
       ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT a.*, u.first_name, u.last_name, u.email, u.phone, u.avatar_url,
              cp.headline, cp.skills, cp.experience_years, cp.education,
              r.original_filename, r.ats_score, r.extracted_skills
       FROM applications a
       JOIN candidate_profiles cp ON a.candidate_id = cp.id
       JOIN users u ON cp.user_id = u.id
       LEFT JOIN resumes r ON a.resume_id = r.id
       ${whereClause}
       ${orderBy}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      ...paginateResponse(result.rows, total, page, limit),
      jobTitle: job.rows[0].title,
    });
  } catch (error: any) {
    console.error('Get job applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications.' });
  }
};

export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, hr_notes, interview_date, interview_location, interview_type, interview_link, rejection_reason } = req.body;

    // Get application
    const appResult = await query(
      `SELECT a.*, j.hr_id, j.title as job_title, cp.user_id as candidate_user_id
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN candidate_profiles cp ON a.candidate_id = cp.id
       WHERE a.id = $1`,
      [id]
    );

    if (appResult.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const app = appResult.rows[0];
    if (app.hr_id !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    // Update application
    const result = await query(
      `UPDATE applications SET status = $1, hr_notes = COALESCE($2, hr_notes),
       interview_date = $3, interview_location = $4, interview_type = $5,
       interview_link = $6, rejection_reason = $7
       WHERE id = $8
       RETURNING *`,
      [status, hr_notes, interview_date, interview_location, interview_type, interview_link, rejection_reason, id]
    );

    // Create interview record if scheduling
    if (status === 'interview_scheduled' && interview_date) {
      await query(
        `INSERT INTO interviews (application_id, job_id, candidate_id, hr_id, scheduled_at, type, location, meeting_link)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, app.job_id, app.candidate_id, req.user!.userId, interview_date, interview_type, interview_location, interview_link]
      );
    }

    // Create notification for candidate
    const statusMessages: Record<string, string> = {
      under_review: 'Your application is now under review.',
      shortlisted: 'Congratulations! You have been shortlisted.',
      interview_scheduled: `Interview scheduled for ${interview_date ? new Date(interview_date).toLocaleString() : 'upcoming'}.`,
      selected: 'Congratulations! You have been selected for this position.',
      rejected: rejection_reason ? `Application status: ${rejection_reason}` : 'Application was not successful.',
    };

    await query(
      `INSERT INTO notifications (user_id, type, title, message, data)
       VALUES ($1, $2, $3, $4, $5)`,
      [app.candidate_user_id, 'application_update',
       `Application ${status.replace('_', ' ').toUpperCase()}`,
       statusMessages[status] || `Your application status has been updated to ${status}.`,
       JSON.stringify({ application_id: id, job_title: app.job_title, new_status: status })]
    );

    res.json({ message: 'Application updated.', application: result.rows[0] });
  } catch (error: any) {
    console.error('Update application error:', error);
    res.status(500).json({ error: 'Failed to update application.' });
  }
};

export const getCompanyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query('SELECT * FROM company_profiles WHERE user_id = $1', [req.user!.userId]);
    res.json({ company: result.rows[0] || null });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch company profile.' });
  }
};

export const updateCompanyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { company_name, company_description, industry, company_size, website, location } = req.body;

    const result = await query(
      `UPDATE company_profiles SET
        company_name = COALESCE($1, company_name),
        company_description = COALESCE($2, company_description),
        industry = COALESCE($3, industry),
        company_size = COALESCE($4, company_size),
        website = COALESCE($5, website),
        location = COALESCE($6, location)
      WHERE user_id = $7
      RETURNING *`,
      [company_name, company_description, industry, company_size, website, location, req.user!.userId]
    );

    res.json({ message: 'Company profile updated.', company: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update company profile.' });
  }
};

export const getAIRankedCandidates = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;

    const job = await query('SELECT id, hr_id, title, description, required_skills FROM jobs WHERE id = $1', [jobId]);
    if (job.rows.length === 0) return res.status(404).json({ error: 'Job not found.' });
    if (job.rows[0].hr_id !== req.user!.userId) return res.status(403).json({ error: 'Not authorized.' });

    const applications = await query(
      `SELECT a.id, a.ai_match_score, a.skill_match_percentage, a.experience_match_percentage,
              a.education_match_percentage, a.ai_analysis, u.first_name, u.last_name, u.email,
              cp.skills, cp.experience_years, cp.education, r.ats_score
       FROM applications a
       JOIN candidate_profiles cp ON a.candidate_id = cp.id
       JOIN users u ON cp.user_id = u.id
       LEFT JOIN resumes r ON a.resume_id = r.id
       WHERE a.job_id = $1
       ORDER BY a.ai_match_score DESC`,
      [jobId]
    );

    // If AI ranking is needed, rank the candidates
    let rankedCandidates = applications.rows;
    if (rankedCandidates.length > 0) {
      try {
        const aiRanking = await rankCandidates(
          rankedCandidates.map((c: any) => ({
            id: c.id,
            name: `${c.first_name} ${c.last_name}`,
            skills: c.skills || [],
            experience_years: c.experience_years || 0,
            education: c.education || [],
            atsScore: c.ats_score || 0,
          })),
          job.rows[0]
        );
        if (aiRanking) {
          rankedCandidates = rankedCandidates.map((c: any) => ({
            ...c,
            ai_ranking_position: aiRanking.find((r: any) => r.applicationId === c.id)?.rank || 0,
            ai_ranking_score: aiRanking.find((r: any) => r.applicationId === c.id)?.score || c.ai_match_score,
          }));
          rankedCandidates.sort((a: any, b: any) => (b.ai_ranking_score || 0) - (a.ai_ranking_score || 0));
        }
      } catch (aiError) {
        console.error('AI ranking error:', aiError);
      }
    }

    res.json({ candidates: rankedCandidates, total: rankedCandidates.length });
  } catch (error: any) {
    console.error('AI ranking error:', error);
    res.status(500).json({ error: 'Failed to rank candidates.' });
  }
};
