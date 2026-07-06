export type UserRole = 'candidate' | 'hr' | 'admin';

export type ApplicationStatus =
  | 'applied'
  | 'under_review'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'selected'
  | 'rejected'
  | 'withdrawn';

export type JobStatus = 'active' | 'closed' | 'draft' | 'archived';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
export type InterviewType = 'online' | 'in-person' | 'phone';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  avatar_url?: string;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface CandidateProfile {
  id: string;
  user_id: string;
  headline?: string;
  bio?: string;
  location?: string;
  phone?: string;
  linkedin_url?: string;
  portfolio_url?: string;
  skills: string[];
  experience_years: number;
  education: string[];
  certifications: string[];
  preferred_job_types: string[];
  preferred_locations: string[];
  is_open_to_work: boolean;
  profile_completion: number;
}

export interface CompanyProfile {
  id: string;
  user_id: string;
  company_name: string;
  company_description?: string;
  industry?: string;
  company_size?: string;
  website?: string;
  location?: string;
  logo_url?: string;
  is_verified: boolean;
}

export interface Job {
  id: string;
  hr_id: string;
  company_id?: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  required_skills: string[];
  preferred_skills: string[];
  education_required?: string;
  experience_required?: string;
  job_type: JobType;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  category?: string;
  department?: string;
  vacancies: number;
  status: JobStatus;
  application_deadline?: string;
  is_featured: boolean;
  hr_name?: string;
  company_name?: string;
  logo_url?: string;
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  candidate_id: string;
  resume_id?: string;
  cover_letter?: string;
  status: ApplicationStatus;
  ai_match_score: number;
  ai_ranking?: number;
  ai_analysis?: any;
  skill_match_percentage?: number;
  experience_match_percentage?: number;
  education_match_percentage?: number;
  hr_notes?: string;
  interview_date?: string;
  interview_location?: string;
  interview_type?: InterviewType;
  interview_link?: string;
  rejection_reason?: string;
  is_duplicate: boolean;
  applied_at: string;
  job_title?: string;
  job_location?: string;
  job_type?: string;
  company_name?: string;
  logo_url?: string;
}

export interface Resume {
  id: string;
  candidate_id: string;
  original_filename?: string;
  file_path?: string;
  file_type?: string;
  file_size?: number;
  parsed_content?: string;
  extracted_skills: string[];
  ats_score: number;
  ai_summary?: string;
  is_primary: boolean;
  uploaded_at: string;
}

export interface Interview {
  id: string;
  application_id: string;
  job_id: string;
  candidate_id: string;
  hr_id: string;
  scheduled_at: string;
  duration_minutes: number;
  type: InterviewType;
  location?: string;
  meeting_link?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  feedback?: string;
  rating?: number;
  job_title?: string;
  company_name?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message?: string;
  data?: any;
  is_read: boolean;
  created_at: string;
}

export interface AIAnalysis {
  matchScore: number;
  skillMatch: number;
  experienceMatch: number;
  educationMatch: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
}

export interface SkillGap {
  requiredSkills: {
    matched: string[];
    missing: string[];
    score: number;
  };
  preferredSkills: {
    matched: string[];
    missing: string[];
    score: number;
  };
  overallScore: number;
  recommendations: Array<{
    skill: string;
    priority: string;
    suggestion: string;
  }>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
