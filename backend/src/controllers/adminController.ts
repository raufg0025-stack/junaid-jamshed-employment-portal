import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { paginateResponse } from '../utils/helpers';

export const getAdminDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await query(`
      SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM users WHERE role = 'candidate') as total_candidates,
        (SELECT COUNT(*) FROM users WHERE role = 'hr') as total_hr,
        (SELECT COUNT(*) FROM jobs) as total_jobs,
        (SELECT COUNT(*) FROM jobs WHERE status = 'active') as active_jobs,
        (SELECT COUNT(*) FROM applications) as total_applications,
        (SELECT COUNT(*) FROM applications WHERE status = 'applied') as pending_applications,
        (SELECT COUNT(*) FROM interviews WHERE status = 'scheduled') as upcoming_interviews,
        (SELECT COUNT(*) FROM notifications WHERE is_read = false) as unread_notifications
    `);

    // Recent registrations
    const recentUsers = await query(
      `SELECT id, email, first_name, last_name, role, is_verified, created_at
       FROM users ORDER BY created_at DESC LIMIT 10`
    );

    // Recent jobs
    const recentJobs = await query(
      `SELECT j.*, u.first_name || ' ' || u.last_name as posted_by,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applicants
       FROM jobs j
       JOIN users u ON j.hr_id = u.id
       ORDER BY j.created_at DESC LIMIT 10`
    );

    // Applications by status
    const applicationsByStatus = await query(`
      SELECT status, COUNT(*) as count
      FROM applications GROUP BY status ORDER BY status
    `);

    // Jobs by status
    const jobsByStatus = await query(`
      SELECT status, COUNT(*) as count
      FROM jobs GROUP BY status ORDER BY status
    `);

    res.json({
      statistics: stats.rows[0],
      recentUsers,
      recentJobs,
      applicationsByStatus: applicationsByStatus.rows,
      jobsByStatus: jobsByStatus.rows,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to load admin dashboard.' });
  }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const { role, search, is_active } = req.query;

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (role && role !== 'all') {
      whereClause += ` AND role = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }

    if (is_active !== undefined) {
      whereClause += ` AND is_active = $${paramIndex}`;
      params.push(is_active === 'true');
      paramIndex++;
    }

    if (search) {
      whereClause += ` AND (email ILIKE $${paramIndex} OR first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const countResult = await query(`SELECT COUNT(*) FROM users ${whereClause}`, params);
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT id, email, first_name, last_name, phone, role, is_active, is_verified, created_at, updated_at
       FROM users ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json(paginateResponse(result.rows, total, page, limit));
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, role, is_active, is_verified } = req.body;

    const result = await query(
      `UPDATE users SET
        first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
        email = COALESCE($3, email), role = COALESCE($4, role),
        is_active = COALESCE($5, is_active), is_verified = COALESCE($6, is_verified)
      WHERE id = $7
      RETURNING id, email, first_name, last_name, role, is_active, is_verified`,
      [first_name, last_name, email, role, is_active, is_verified, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: 'User updated.', user: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update user.' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'User deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete user.' });
  }
};

export const getSystemLogs = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;

    const countResult = await query('SELECT COUNT(*) FROM audit_logs');
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT al.*, u.email, u.first_name, u.last_name
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json(paginateResponse(result.rows, total, page, limit));
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch logs.' });
  }
};

export const getAIUsageStats = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(`
      SELECT
        COUNT(*) as total_analyses,
        COUNT(DISTINCT resume_id) as unique_resumes_analyzed,
        AVG(confidence_score) as avg_confidence,
        analysis_type,
        COUNT(*) as type_count
      FROM ai_analysis_cache
      GROUP BY analysis_type
    `);
    res.json({ aiStats: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch AI stats.' });
  }
};
