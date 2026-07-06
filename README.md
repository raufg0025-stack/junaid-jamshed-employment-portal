# Junaid Jamshed AI-Powered Employment Portal

**MIS University Project | Conceptual Academic Solution**

> *This project is a conceptual academic solution and is not affiliated with or endorsed by Junaid Jamshed.*

---

## Overview

An AI-powered recruitment web application that streamlines the hiring process for **Junaid Jamshed**. The platform connects candidates with HR professionals through intelligent job matching, automated resume analysis, and real-time application tracking.

### Key Features

- **AI-Powered Resume Analysis**: Automatic skill extraction, ATS scoring, and job-specific analysis
- **Smart Job Matching**: AI recommends suitable jobs based on candidate skills and experience
- **Real-Time Application Tracking**: Candidates can track their application status live
- **AI Candidate Ranking**: HR can rank applicants based on job requirements
- **Role-Based Dashboards**: Dedicated interfaces for Candidates, HR, and Admin
- **Interview Management**: Schedule and manage interviews with automated notifications
- **Recruitment Analytics**: Data-driven insights for hiring decisions

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18, TypeScript, Tailwind CSS |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | PostgreSQL |
| **Authentication** | JWT (Access + Refresh Tokens) |
| **AI/ML** | Ollama (Llama 3), Sentence Embeddings, Custom NLP Pipeline |
| **File Upload** | Multer (PDF, DOCX support) |

---

## Project Structure

```
junaid-jamshed-employment-portal/
├── frontend/                 # Next.js React application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── candidate/    # Candidate-specific components
│   │   │   ├── hr/           # HR-specific components
│   │   │   ├── admin/        # Admin-specific components
│   │   │   ├── common/        # Shared components (Layout, Navbar, etc.)
│   │   │   └── dashboard/    # Dashboard shared components
│   │   ├── pages/            # Next.js pages
│   │   │   ├── candidate/    # Candidate routes
│   │   │   ├── hr/           # HR routes
│   │   │   └── admin/        # Admin routes
│   │   ├── contexts/         # React contexts (Auth)
│   │   ├── types/            # TypeScript type definitions
│   │   ├── utils/            # API client, helpers
│   │   └── styles/           # Global CSS with Tailwind
│   └── package.json
│
├── backend/                  # Express.js API server
│   ├── src/
│   │   ├── controllers/      # Request handlers
│   │   ├── routes/           # API route definitions
│   │   ├── middleware/       # Auth, upload, validation
│   │   ├── services/        # AI service, business logic
│   │   ├── config/          # Database, AI configuration
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # Helper functions
│   ├── app.ts               # Express app setup
│   ├── server.ts            # Server entry point
│   └── package.json
│
├── database/
│   └── schema.sql           # PostgreSQL schema with all tables, indexes, triggers
│
├── docs/
│   ├── architecture.md       # System architecture document
│   ├── api-documentation.md  # Complete REST API documentation
│   └── deployment-guide.md   # Deployment and testing guide
│
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/jj-employment-portal.git
cd jj-employment-portal

# 2. Setup database
psql -U postgres -c "CREATE DATABASE jj_employment_portal"
psql -U postgres -d jj_employment_portal -f database/schema.sql

# 3. Setup backend
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev

# 4. Setup frontend (in a new terminal)
cd frontend
npm install
npm run dev

# 5. (Optional) Setup AI with Ollama
# Install Ollama from https://ollama.ai
ollama pull llama3
ollama pull nomic-embed-text
```

Access the application at **http://localhost:3000**

---

## User Roles & Capabilities

### Candidate
- Register and build a professional profile
- Upload CV (PDF/DOCX) with AI-powered analysis
- Browse and apply for jobs with one click
- Track application status in real-time
- Receive AI-powered job recommendations
- Analyze skill gaps for target positions
- Get interview preparation assistance
- View ATS insights for uploaded resumes

### HR
- Create and manage company profile
- Post, edit, and manage job vacancies
- Review applications with AI-powered ranking
- Filter candidates by skills, experience, and education
- Schedule interviews and send notifications
- Track recruitment analytics on dashboard
- Use AI to generate interview questions

### Admin
- Manage all users and their roles
- Oversee all job postings
- Monitor AI system performance
- View system-wide analytics
- Access audit logs
- Configure system settings

---

## AI Features

The platform integrates several AI capabilities:

1. **Resume Parsing**: Extracts skills, experience, education from uploaded resumes
2. **ATS Scoring**: Calculates Applicant Tracking System compatibility scores
3. **Job Matching**: Semantic matching of candidate profiles with job requirements
4. **Candidate Ranking**: Multi-factor ranking using skills (40%), experience (30%), education (20%), ATS (10%)
5. **Skill Gap Analysis**: Identifies missing skills and provides learning recommendations
6. **Interview Questions**: Generates relevant technical, behavioral, and situational questions
7. **Career Chatbot**: AI assistant for career advice and guidance
8. **Job Recommendations**: Personalized job suggestions based on candidate profile

**Note**: AI features require Ollama to be running locally. The system gracefully degrades if AI is unavailable.

---

## Application Tracking Workflow

```
1. Candidate uploads CV
2. AI analyzes resume
3. Candidate applies for a job
4. HR receives the application
5. AI ranks the application
6. HR reviews the candidate
7. HR updates status
8. Candidate tracks live: Applied → Under Review → Shortlisted → Interview Scheduled → Selected/Rejected
```

---

## Database Schema

The PostgreSQL database includes 11 tables:

| Table | Purpose |
|-------|---------|
| users | User accounts with role-based access |
| candidate_profiles | Extended candidate information |
| company_profiles | Company details for HR users |
| resumes | Uploaded resume records |
| jobs | Job vacancy postings |
| applications | Job applications with AI analysis |
| application_status_history | Status change tracking |
| interviews | Interview scheduling |
| notifications | User notification system |
| ai_analysis_cache | Cached AI analysis results |
| job_recommendations | Personalized job recommendations |
| audit_logs | System activity logs |

---

## API Overview

The REST API provides 60+ endpoints:

- **Auth**: Register, Login, Profile, Password
- **Jobs**: CRUD, Search, Filter, Categories
- **Applications**: Apply, Track, Withdraw
- **Candidate**: Dashboard, Profile, Resumes
- **HR**: Dashboard, Applications, Ranking, Company
- **Admin**: Dashboard, Users, Logs, AI Stats
- **AI**: Analyze, Rank, Recommend, Chat, ATS
- **Notifications**: List, Read, Delete

Full API documentation: [docs/api-documentation.md](docs/api-documentation.md)

---

## Deployment

- **Frontend**: Vercel
- **Backend**: Render / Railway / AWS
- **Database**: Supabase PostgreSQL / AWS RDS
- **AI**: Self-hosted (Ollama on VPS)

See [docs/deployment-guide.md](docs/deployment-guide.md) for detailed instructions.

---

## Testing

```bash
# Backend tests
cd backend && npm test

# API health check
curl http://localhost:5000/api/health
```

See [docs/deployment-guide.md#testing-plan](docs/deployment-guide.md) for the complete testing plan.

---

## Course Relevance (MIS)

This project demonstrates:
- **Systems Analysis & Design**: Complete system architecture with UML-style diagrams
- **Database Management**: Normalized PostgreSQL schema with relationships, indexes, and triggers
- **Web Technologies**: Full-stack development with modern frameworks
- **AI Integration**: Practical application of machine learning in business processes
- **Project Management**: Structured development methodology and documentation
- **Business Process Automation**: Digitizing and optimizing recruitment workflow
- **User Experience Design**: Role-based interfaces with responsive design

---

## Contributors

- **MIS Project Team** - University Project

---

## License

This project is created for academic purposes as part of a Management Information Systems (MIS) course.
