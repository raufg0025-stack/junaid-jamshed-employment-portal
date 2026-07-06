import { Request, Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { paginateResponse } from '../utils/helpers';

export const createJob = async (req: AuthRequest, res: Response) => {
  try {
    const {
      title, description, requirements, responsibilities, required_skills,
      preferred_skills, education_required, experience_required, job_type,
      location, salary_min, salary_max, category, department, vacancies,
      application_deadline, company_id,
    } = req.body;

    // Generate AI keywords from job description
    const ai_keywords = [
      ...(required_skills || []),
      ...(preferred_skills || []),
      title.toLowerCase().split(' '),
      category?.toLowerCase(),
    ].flat().filter(Boolean);

    const result = await query(
      `INSERT INTO jobs (
        hr_id, company_id, title, description, requirements, responsibilities,
        required_skills, preferred_skills, education_required, experience_required,
        job_type, location, salary_min, salary_max, category, department,
        vacancies, application_deadline, ai_keywords
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *`,
      [
        req.user!.userId, company_id, title, description,
        JSON.stringify(requirements || []), JSON.stringify(responsibilities || []),
        required_skills || [], preferred_skills || [],
        education_required, experience_required, job_type,
        location, salary_min, salary_max, category, department,
        vacancies || 1, application_deadline, ai_keywords,
      ]
    );

    res.status(201).json({ message: 'Job created successfully.', job: result.rows[0] });
  } catch (error: any) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job.' });
  }
};

export const getJobs = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const { search, category, job_type, location, status, skills } = req.query;

    let whereClause = 'WHERE j.status = $1';
    const params: any[] = ['active'];
    let paramIndex = 2;

    if (search) {
      whereClause += ` AND (j.title ILIKE $${paramIndex} OR j.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (category) {
      whereClause += ` AND j.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (job_type) {
      whereClause += ` AND j.job_type = $${paramIndex}`;
      params.push(job_type);
      paramIndex++;
    }

    if (location) {
      whereClause += ` AND j.location ILIKE $${paramIndex}`;
      params.push(`%${location}%`);
      paramIndex++;
    }

    if (status && status !== 'all') {
      whereClause += ` AND j.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (skills) {
      const skillArray = (skills as string).split(',');
      whereClause += ` AND j.required_skills && $${paramIndex}`;
      params.push(skillArray);
      paramIndex++;
    }

    // Count total
    const countResult = await query(
      `SELECT COUNT(*) FROM jobs j ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Fetch jobs
    const result = await query(
      `SELECT j.*, u.first_name || ' ' || u.last_name as hr_name,
              cp.company_name, cp.logo_url
       FROM jobs j
       LEFT JOIN users u ON j.hr_id = u.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       ${whereClause}
       ORDER BY j.is_featured DESC, j.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json(paginateResponse(result.rows, total, page, limit));
  } catch (error: any) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs.' });
  }
};

export const getJobById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT j.*, u.first_name || ' ' || u.last_name as hr_name,
              u.email as hr_email, cp.company_name, cp.logo_url,
              cp.company_description, cp.industry, cp.company_size, cp.website,
              cp.location as company_location
       FROM jobs j
       LEFT JOIN users u ON j.hr_id = u.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       WHERE j.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    res.json({ job: result.rows[0] });
  } catch (error: any) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to fetch job.' });
  }
};

export const updateJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title, description, requirements, responsibilities, required_skills,
      preferred_skills, education_required, experience_required, job_type,
      location, salary_min, salary_max, category, department, vacancies,
      status, application_deadline,
    } = req.body;

    // Verify ownership
    const job = await query('SELECT hr_id FROM jobs WHERE id = $1', [id]);
    if (job.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }
    if (job.rows[0].hr_id !== req.user!.userId && req.user!.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    const result = await query(
      `UPDATE jobs SET
        title = COALESCE($1, title), description = COALESCE($2, description),
        requirements = COALESCE($3, requirements), responsibilities = COALESCE($4, responsibilities),
        required_skills = COALESCE($5, required_skills), preferred_skills = COALESCE($6, preferred_skills),
        education_required = COALESCE($7, education_required), experience_required = COALESCE($8, experience_required),
        job_type = COALESCE($9, job_type), location = COALESCE($10, location),
        salary_min = COALESCE($11, salary_min), salary_max = COALESCE($12, salary_max),
        category = COALESCE($13, category), department = COALESCE($14, department),
        vacancies = COALESCE($15, vacancies), status = COALESCE($16, status),
        application_deadline = COALESCE($17, application_deadline)
      WHERE id = $18
      RETURNING *`,
      [title, description, requirements ? JSON.stringify(requirements) : null,
       responsibilities ? JSON.stringify(responsibilities) : null,
       required_skills, preferred_skills, education_required, experience_required,
       job_type, location, salary_min, salary_max, category, department,
       vacancies, status, application_deadline, id]
    );

    res.json({ message: 'Job updated.', job: result.rows[0] });
  } catch (error: any) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Failed to update job.' });
  }
};

export const deleteJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const job = await query('SELECT hr_id FROM jobs WHERE id = $1', [id]);
    if (job.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found.' });
    }
    if (job.rows[0].hr_id !== req.user!.userId && req.user!.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    await query('UPDATE jobs SET status = $1 WHERE id = $2', ['archived', id]);
    res.json({ message: 'Job archived.' });
  } catch (error: any) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job.' });
  }
};

export const getJobCategories = async (req: Request, res: Response) => {
  try {
    const result = await query(
      'SELECT DISTINCT category FROM jobs WHERE status = $1 AND category IS NOT NULL ORDER BY category',
      ['active']
    );
    res.json({ categories: result.rows.map(r => r.category) });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch categories.' });
  }
};
