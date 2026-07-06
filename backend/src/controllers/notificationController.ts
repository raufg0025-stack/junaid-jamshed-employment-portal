import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { paginateResponse } from '../utils/helpers';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const countResult = await query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1',
      [req.user!.userId]
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT * FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user!.userId, limit, offset]
    );

    const unreadCount = await query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user!.userId]
    );

    res.json({
      ...paginateResponse(result.rows, total, page, limit),
      unreadCount: parseInt(unreadCount.rows[0].count),
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch notifications.' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2',
      [id, req.user!.userId]
    );
    res.json({ message: 'Notification marked as read.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update notification.' });
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    await query(
      'UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false',
      [req.user!.userId]
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update notifications.' });
  }
};

export const deleteNotification = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
      [id, req.user!.userId]
    );
    res.json({ message: 'Notification deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete notification.' });
  }
};

export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user!.userId]
    );
    res.json({ unreadCount: parseInt(result.rows[0].count) });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to get unread count.' });
  }
};
