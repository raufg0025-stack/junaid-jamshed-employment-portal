import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types';

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'default-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'default-refresh-secret', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'default-refresh-secret') as JwtPayload;
};

export const generateOTP = (length: number = 6): string => {
  return Math.floor(100000 + Math.random() * 900000).toString().substring(0, length);
};

export const calculateProfileCompletion = (profile: any): number => {
  let score = 0;
  const fields = [
    'headline', 'bio', 'location', 'phone', 'linkedin_url',
    'portfolio_url', 'skills', 'experience_years', 'education',
  ];
  const filledFields = fields.filter(f => profile[f] && (
    typeof profile[f] === 'string' ? profile[f].length > 0 :
    Array.isArray(profile[f]) ? profile[f].length > 0 : true
  ));
  score = Math.round((filledFields.length / fields.length) * 100);
  return score;
};

export const paginateResponse = (data: any[], total: number, page: number, limit: number) => {
  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
};

export const asyncHandler = (fn: Function) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
