import { Request, Response } from 'express';
import { query } from '../config/database';
import { hashPassword, comparePassword, generateToken, generateRefreshToken } from '../utils/helpers';
import { AuthRequest } from '../middleware/auth';
import { UserRole } from '../types';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, first_name, last_name, role } = req.body;

    // Check if user exists
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered.' });
    }

    // Validate role
    if (role && !Object.values(UserRole).includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be candidate, hr, or admin.' });
    }

    const userRole = role || UserRole.CANDIDATE;
    const hashedPassword = await hashPassword(password);

    // Create user
    const result = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, first_name, last_name, role, is_verified, created_at`,
      [email, hashedPassword, first_name, last_name, userRole]
    );

    const user = result.rows[0];

    // Create profile based on role
    if (userRole === UserRole.CANDIDATE) {
      await query(
        `INSERT INTO candidate_profiles (user_id) VALUES ($1)`,
        [user.id]
      );
    } else if (userRole === UserRole.HR) {
      await query(
        `INSERT INTO company_profiles (user_id, company_name) VALUES ($1, $2)`,
        [user.id, `${first_name}'s Company`]
      );
    }

    // Generate tokens
    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    res.status(201).json({
      message: 'User registered successfully.',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        is_verified: user.is_verified,
      },
      token,
      refreshToken,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed.' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const result = await query(
      'SELECT id, email, password_hash, first_name, last_name, role, is_active, is_verified FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(403).json({ error: 'Account is deactivated. Contact admin.' });
    }

    const isValidPassword = await comparePassword(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    res.json({
      message: 'Login successful.',
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        is_verified: user.is_verified,
      },
      token,
      refreshToken,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed.' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT id, email, first_name, last_name, phone, role, is_active,
              is_verified, avatar_url, created_at
       FROM users WHERE id = $1`,
      [req.user?.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const user = result.rows[0];

    // Get role-specific profile
    let profile = null;
    if (user.role === UserRole.CANDIDATE) {
      const profileResult = await query(
        'SELECT * FROM candidate_profiles WHERE user_id = $1',
        [user.id]
      );
      profile = profileResult.rows[0] || null;
    } else if (user.role === UserRole.HR) {
      const profileResult = await query(
        'SELECT * FROM company_profiles WHERE user_id = $1',
        [user.id]
      );
      profile = profileResult.rows[0] || null;
    }

    res.json({ user, profile });
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { first_name, last_name, phone } = req.body;

    const result = await query(
      `UPDATE users SET first_name = COALESCE($1, first_name),
       last_name = COALESCE($2, last_name),
       phone = COALESCE($3, phone)
       WHERE id = $4
       RETURNING id, email, first_name, last_name, phone, role`,
      [first_name, last_name, phone, req.user?.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: 'Profile updated.', user: result.rows[0] });
  } catch (error: any) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { current_password, new_password } = req.body;

    const result = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user?.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const isValid = await comparePassword(current_password, result.rows[0].password_hash);
    if (!isValid) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const hashedPassword = await hashPassword(new_password);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hashedPassword, req.user?.userId]);

    res.json({ message: 'Password changed successfully.' });
  } catch (error: any) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password.' });
  }
};

export const refreshTokenHandler = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token required.' });
    }

    const { verifyRefreshToken, generateToken, generateRefreshToken } = await import('../utils/helpers');
    const decoded = verifyRefreshToken(refreshToken);

    const result = await query('SELECT id, email, role FROM users WHERE id = $1 AND is_active = true', [decoded.userId]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found or inactive.' });
    }

    const user = result.rows[0];
    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const newToken = generateToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    res.json({ token: newToken, refreshToken: newRefreshToken });
  } catch (error: any) {
    console.error('Refresh token error:', error);
    res.status(401).json({ error: 'Invalid refresh token.' });
  }
};
