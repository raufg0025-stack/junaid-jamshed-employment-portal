import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { calculateProfileCompletion } from '../utils/helpers';

export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const candidateResult = await query(
      'SELECT * FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    if (candidateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Candidate profile not found.' });
    }

    const candidateId = candidateResult.rows[0].id;

    // Get statistics
    const applicationsCount = await query(
      `SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'applied' THEN 1 END) as applied,
        COUNT(CASE WHEN status = 'under_review' THEN 1 END) as under_review,
        COUNT(CASE WHEN status = 'shortlisted' THEN 1 END) as shortlisted,
        COUNT(CASE WHEN status = 'interview_scheduled' THEN 1 END) as interview_scheduled,
        COUNT(CASE WHEN status = 'selected' THEN 1 END) as selected,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected
      FROM applications WHERE candidate_id = $1`,
      [candidateId]
    );

    // Get upcoming interviews
    const upcomingInterviews = await query(
      `SELECT i.*, j.title as job_title, cp.company_name
       FROM interviews i
       JOIN jobs j ON i.job_id = j.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       WHERE i.candidate_id = $1 AND i.status = 'scheduled'
       ORDER BY i.scheduled_at ASC
       LIMIT 5`,
      [candidateId]
    );

    // Get recent applications
    const recentApplications = await query(
      `SELECT a.*, j.title as job_title, j.location, cp.company_name
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       LEFT JOIN company_profiles cp ON j.company_id = cp.id
       WHERE a.candidate_id = $1
       ORDER BY a.applied_at DESC
       LIMIT 5`,
      [candidateId]
    );

    // Get profile completion
    const profile = candidateResult.rows[0];
    const profileCompletion = calculateProfileCompletion(profile);

    // Get resume
    const resume = await query(
      'SELECT id, original_filename, ats_score, is_primary FROM resumes WHERE candidate_id = $1 ORDER BY is_primary DESC LIMIT 1',
      [candidateId]
    );

    res.json({
      profile: { ...profile, profile_completion: profileCompletion },
      statistics: applicationsCount.rows[0],
      upcomingInterviews: upcomingInterviews.rows,
      recentApplications: recentApplications.rows,
      resume: resume.rows[0] || null,
    });
  } catch (error: any) {
    console.error('Candidate dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard.' });
  }
};

export const updateCandidateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const {
      headline, bio, location, phone, linkedin_url, portfolio_url,
      skills, experience_years, education, certifications,
      preferred_job_types, preferred_locations, is_open_to_work,
    } = req.body;

    const result = await query(
      `UPDATE candidate_profiles SET
        headline = COALESCE($1, headline), bio = COALESCE($2, bio),
        location = COALESCE($3, location), phone = COALESCE($4, phone),
        linkedin_url = COALESCE($5, linkedin_url), portfolio_url = COALESCE($6, portfolio_url),
        skills = COALESCE($7, skills), experience_years = COALESCE($8, experience_years),
        education = COALESCE($9, education), certifications = COALESCE($10, certifications),
        preferred_job_types = COALESCE($11, preferred_job_types),
        preferred_locations = COALESCE($12, preferred_locations),
        is_open_to_work = COALESCE($13, is_open_to_work)
      WHERE user_id = $14
      RETURNING *`,
      [headline, bio, location, phone, linkedin_url, portfolio_url,
       skills, experience_years, education, certifications,
       preferred_job_types, preferred_locations, is_open_to_work,
       req.user!.userId]
    );

    // Update profile completion
    const profile = result.rows[0];
    const completion = calculateProfileCompletion(profile);
    await query('UPDATE candidate_profiles SET profile_completion = $1 WHERE user_id = $2',
      [completion, req.user!.userId]);

    res.json({ message: 'Profile updated.', profile: { ...profile, profile_completion: completion } });
  } catch (error: any) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

export const uploadResume = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    const candidateId = candidateResult.rows[0].id;

    const file = req.file;
    const ext = file.originalname.split('.').pop()?.toLowerCase();

    // Save resume record
    const result = await query(
      `INSERT INTO resumes (candidate_id, original_filename, file_path, file_type, file_size)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [candidateId, file.originalname, file.path, ext, file.size]
    );

    // If first resume, set as primary
    const count = await query('SELECT COUNT(*) FROM resumes WHERE candidate_id = $1', [candidateId]);
    if (parseInt(count.rows[0].count) === 1) {
      await query('UPDATE resumes SET is_primary = true WHERE id = $1', [result.rows[0].id]);
    }

    res.status(201).json({ message: 'Resume uploaded.', resume: result.rows[0] });
  } catch (error: any) {
    console.error('Upload resume error:', error);
    res.status(500).json({ error: 'Failed to upload resume.' });
  }
};

export const getResumes = async (req: AuthRequest, res: Response) => {
  try {
    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    const result = await query(
      'SELECT * FROM resumes WHERE candidate_id = $1 ORDER BY is_primary DESC, uploaded_at DESC',
      [candidateResult.rows[0].id]
    );
    res.json({ resumes: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch resumes.' });
  }
};

export const deleteResume = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    await query('DELETE FROM resumes WHERE id = $1 AND candidate_id = $2', [id, candidateResult.rows[0].id]);
    res.json({ message: 'Resume deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete resume.' });
  }
};

export const setPrimaryResume = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const candidateResult = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = $1',
      [req.user!.userId]
    );
    const candidateId = candidateResult.rows[0].id;

    await query('UPDATE resumes SET is_primary = false WHERE candidate_id = $1', [candidateId]);
    await query('UPDATE resumes SET is_primary = true WHERE id = $1 AND candidate_id = $2', [id, candidateId]);

    res.json({ message: 'Primary resume updated.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update primary resume.' });
  }
};
