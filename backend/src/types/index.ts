export enum UserRole {
  CANDIDATE = 'candidate',
  HR = 'hr',
  ADMIN = 'admin'
}

export enum ApplicationStatus {
  APPLIED = 'applied',
  UNDER_REVIEW = 'under_review',
  SHORTLISTED = 'shortlisted',
  INTERVIEW_SCHEDULED = 'interview_scheduled',
  SELECTED = 'selected',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn'
}

export enum JobStatus {
  ACTIVE = 'active',
  CLOSED = 'closed',
  DRAFT = 'draft',
  ARCHIVED = 'archived'
}

export enum JobType {
  FULL_TIME = 'full-time',
  PART_TIME = 'part-time',
  CONTRACT = 'contract',
  INTERNSHIP = 'internship',
  REMOTE = 'remote'
}

export enum InterviewType {
  ONLINE = 'online',
  IN_PERSON = 'in-person',
  PHONE = 'phone'
}

export enum InterviewStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RESCHEDULED = 'rescheduled'
}

export interface IUser {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  avatar_url?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ICompanyProfile {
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
  created_at: Date;
  updated_at: Date;
}

export interface ICandidateProfile {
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
  created_at: Date;
  updated_at: Date;
}

export interface IResume {
  id: string;
  candidate_id: string;
  original_filename?: string;
  file_path?: string;
  file_type?: string;
  file_size?: number;
  parsed_content?: string;
  extracted_skills: string[];
  extracted_experience: any;
  extracted_education: any;
  ats_score: number;
  ai_summary?: string;
  is_primary: boolean;
  uploaded_at: Date;
}

export interface IJob {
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
  application_deadline?: Date;
  is_featured: boolean;
  ai_keywords: string[];
  created_at: Date;
  updated_at: Date;
}

export interface IApplication {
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
  interview_date?: Date;
  interview_location?: string;
  interview_type?: InterviewType;
  interview_link?: string;
  rejection_reason?: string;
  is_duplicate: boolean;
  applied_at: Date;
  updated_at: Date;
}

export interface INotification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message?: string;
  data?: any;
  is_read: boolean;
  created_at: Date;
}

export interface IInterview {
  id: string;
  application_id: string;
  job_id: string;
  candidate_id: string;
  hr_id: string;
  scheduled_at: Date;
  duration_minutes: number;
  type: InterviewType;
  location?: string;
  meeting_link?: string;
  status: InterviewStatus;
  feedback?: string;
  rating?: number;
  ai_generated_questions?: any;
  created_at: Date;
  updated_at: Date;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AIAnalysisResult {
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

export interface ResumeParseResult {
  skills: string[];
  experience: any[];
  education: any[];
  summary: string;
  keywords: string[];
  atsScore: number;
}
