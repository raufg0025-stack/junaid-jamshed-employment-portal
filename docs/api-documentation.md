# REST API Documentation

## Junaid Jamshed AI-Powered Employment Portal

**Base URL**: `http://localhost:5000/api` (development)  
**Content Type**: `application/json`  
**Authentication**: Bearer token in Authorization header  

---

## 1. Authentication Endpoints

### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "candidate"
}
```
**Response (201):**
```json
{
  "message": "User registered successfully.",
  "user": { "id": "uuid", "email": "...", "first_name": "...", "last_name": "...", "role": "candidate" },
  "token": "jwt_token...",
  "refreshToken": "refresh_token..."
}
```

### POST /api/auth/login
Authenticate and receive tokens.

**Request Body:**
```json
{ "email": "user@example.com", "password": "password123" }
```
**Response (200):**
```json
{
  "message": "Login successful.",
  "user": { ... },
  "token": "jwt_token...",
  "refreshToken": "refresh_token..."
}
```

### GET /api/auth/me
Get current authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

### PUT /api/auth/profile
Update user profile.

**Request Body:**
```json
{ "first_name": "John", "last_name": "Doe", "phone": "+92 300 1234567" }
```

### PUT /api/auth/change-password
Change password.

**Request Body:**
```json
{ "current_password": "oldpass", "new_password": "newpass" }
```

### POST /api/auth/refresh-token
Refresh expired access token.

**Request Body:**
```json
{ "refreshToken": "refresh_token..." }
```

---

## 2. Job Endpoints

### GET /api/jobs
List all active jobs with optional filtering.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20) |
| search | string | Search in title/description |
| category | string | Filter by category |
| job_type | string | Filter by type (full-time, part-time, contract, internship, remote) |
| location | string | Filter by location |
| skills | string | Comma-separated skill filter |
| status | string | Filter by status (default: active) |

### GET /api/jobs/:id
Get job details by ID.

### POST /api/jobs
Create a new job posting. (HR/Admin only)

**Request Body:**
```json
{
  "title": "Senior Retail Associate",
  "description": "We are looking for...",
  "requirements": ["Bachelor's degree", "2 years experience"],
  "responsibilities": ["Manage inventory", "Customer service"],
  "required_skills": ["customer service", "sales", "inventory management"],
  "preferred_skills": ["retail management", "POS systems"],
  "education_required": "Bachelor's degree",
  "experience_required": "2-3 years",
  "job_type": "full-time",
  "location": "Karachi",
  "salary_min": 50000,
  "salary_max": 80000,
  "category": "Retail",
  "department": "Sales",
  "vacancies": 2
}
```

### PUT /api/jobs/:id
Update job details. (HR/Admin only)

### DELETE /api/jobs/:id
Archive a job. (HR/Admin only)

### GET /api/jobs/categories
Get list of distinct job categories.

---

## 3. Application Endpoints

### POST /api/applications
Apply for a job. (Candidate only)

**Request Body:**
```json
{
  "job_id": "uuid",
  "cover_letter": "I am interested in...",
  "resume_id": "uuid"
}
```

### GET /api/applications
Get current user's applications. (Candidate only)

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| status | string | Filter by status |

### GET /api/applications/:id
Get application details.

### POST /api/applications/:id/withdraw
Withdraw an application. (Candidate only)

---

## 4. Candidate Endpoints

### GET /api/candidate/dashboard
Get candidate dashboard data including statistics, interviews, applications.

### PUT /api/candidate/profile
Update candidate profile.

**Request Body:**
```json
{
  "headline": "Senior Software Engineer",
  "bio": "Experienced developer...",
  "location": "Karachi",
  "skills": ["JavaScript", "React", "Node.js"],
  "experience_years": 5,
  "education": ["BS Computer Science"],
  "linkedin_url": "https://linkedin.com/in/..."
}
```

### POST /api/candidate/resume
Upload resume file. (multipart/form-data)

### GET /api/candidate/resumes
List all uploaded resumes.

### DELETE /api/candidate/resume/:id
Delete a resume.

### PUT /api/candidate/resume/:id/primary
Set a resume as primary.

---

## 5. HR Endpoints

### GET /api/hr/dashboard
Get HR dashboard with statistics, active jobs, recent applications.

### GET /api/hr/company
Get company profile.

### PUT /api/hr/company
Update company profile.

**Request Body:**
```json
{
  "company_name": "Junaid Jamshed",
  "company_description": "Leading fashion brand...",
  "industry": "Retail",
  "company_size": "1000+",
  "website": "https://junaidjamshed.com",
  "location": "Karachi"
}
```

### GET /api/hr/applications/:jobId
Get all applications for a specific job.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| status | string | Filter by status |
| search | string | Search by name/email |
| sort | string | Sort by (date, name, status) |

### PUT /api/hr/applications/:id/status
Update application status.

**Request Body:**
```json
{
  "status": "interview_scheduled",
  "interview_date": "2024-02-15T10:00:00Z",
  "interview_type": "online",
  "interview_link": "https://meet.google.com/...",
  "hr_notes": "Strong candidate"
}
```

### GET /api/hr/ranking/:jobId
Get AI-ranked candidates for a job.

---

## 6. Admin Endpoints

### GET /api/admin/dashboard
Get system-wide statistics.

### GET /api/admin/users
List all users with filtering.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| role | string | Filter by role |
| search | string | Search by name/email |
| is_active | boolean | Filter by active status |

### PUT /api/admin/users/:id
Update user details.

### DELETE /api/admin/users/:id
Delete a user.

### GET /api/admin/logs
View system audit logs.

### GET /api/admin/ai-stats
Get AI usage statistics.

---

## 7. AI Endpoints

### POST /api/ai/analyze
Analyze resume against job requirements.

**Request Body:**
```json
{
  "resume_id": "uuid",
  "job_id": "uuid"
}
```
**Response:**
```json
{
  "analysis": {
    "matchScore": 85,
    "skillMatch": 90,
    "experienceMatch": 80,
    "educationMatch": 100,
    "matchedSkills": ["JavaScript", "React"],
    "missingSkills": ["TypeScript"],
    "strengths": ["Strong technical background"],
    "weaknesses": ["Limited leadership experience"],
    "recommendation": "Strong match - recommend interview",
    "suggestions": ["Consider learning TypeScript"]
  }
}
```

### POST /api/ai/interview-questions
Generate AI interview questions.

**Request Body:**
```json
{
  "job_id": "uuid",
  "candidate_id": "uuid"
}
```

### GET /api/ai/recommendations
Get AI job recommendations for current candidate.

### GET /api/ai/skill-gap/:job_id
Analyze skill gap for a specific job.

### POST /api/ai/chat
Chat with AI career assistant.

**Request Body:**
```json
{
  "message": "How can I improve my resume?",
  "context": { "role": "candidate", "skills": ["JavaScript"] }
}
```

### GET /api/ai/ats-insights
Get ATS analysis insights for uploaded resumes.

---

## 8. Notification Endpoints

### GET /api/notifications
Get user notifications.

### GET /api/notifications/unread-count
Get count of unread notifications.

### PUT /api/notifications/:id/read
Mark a notification as read.

### PUT /api/notifications/read-all
Mark all notifications as read.

### DELETE /api/notifications/:id
Delete a notification.

---

## 9. Application Status Flow

```
Applied → Under Review → Shortlisted → Interview Scheduled → Selected
                                                     ↓
                                                 Rejected
```

Valid statuses: `applied`, `under_review`, `shortlisted`, `interview_scheduled`, `selected`, `rejected`, `withdrawn`

---

## 10. Error Response Format

```json
{
  "error": "Error Type",
  "message": "Human-readable error message"
}
```

**HTTP Status Codes:**
| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
