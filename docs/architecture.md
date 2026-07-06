# System Architecture Document

## Junaid Jamshed AI-Powered Employment Portal

---

## 1. System Overview

The Junaid Jamshed Employment Portal is a modern, AI-powered recruitment platform built with a microservices-oriented architecture. It connects candidates with HR professionals through an intelligent matching system that leverages machine learning and natural language processing.

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │              Next.js Frontend (React/TypeScript)             │   │
│  │                                                              │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │   │
│  │  │Candidate │ │   HR     │ │  Admin   │ │ Public Pages │   │   │
│  │  │ Dashboard│ │ Dashboard│ │ Dashboard│ │ (Jobs, etc)  │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │   │
│  │                                                              │   │
│  │  ┌──────────────────────────────────────────────────────┐   │   │
│  │  │           Common Components (Layout, Navbar,         │   │   │
│  │  │           ProtectedRoute, Cards, Forms)              │   │   │
│  │  └──────────────────────────────────────────────────────┘   │   │
│  │                                                              │   │
│  │  ┌──────────────────────────────────────────────────────┐   │   │
│  │  │      State Management: AuthContext + Custom Hooks    │   │   │
│  │  └──────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ HTTP/HTTPS (REST API)
                           │ JWT Authentication
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        API GATEWAY LAYER                             │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │           Express.js Server (Node.js/TypeScript)              │   │
│  │                                                               │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │   │
│  │  │  Auth    │ │  Jobs    │ │Application│ │  Candidate   │   │   │
│  │  │ Routes   │ │  Routes  │ │  Routes   │ │  Routes      │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │   │
│  │                                                               │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │   │
│  │  │    HR    │ │  Admin   │ │    AI    │ │Notifications │   │   │
│  │  │ Routes   │ │  Routes  │ │ Routes   │ │  Routes      │   │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │   │
│  │                                                               │   │
│  │  Middleware: Auth, Upload, Validation, Rate Limiting, CORS   │   │
│  └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
            ┌──────────────┼──────────────────┐
            ▼              ▼                   ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
│   PostgreSQL     │ │  File System │ │   Ollama API     │
│   Database       │ │  (Uploads)   │ │   (Local AI)     │
│                  │ │              │ │                  │
│  ┌────────────┐  │ │  ┌────────┐ │ │  ┌────────────┐  │
│  │  Users     │  │ │  │Resumes │ │ │  │ Llama 3   │  │
│  │  Jobs      │  │ │  │Avatars │ │ │  │ Embedding │  │
│  │Applications│  │ │  │Logos   │ │ │  │ Models    │  │
│  │  Resumes   │  │ │  └────────┘ │ │  └────────────┘  │
│  │Interviews  │  │ │              │ │                  │
│  │ Notifs     │  │ │              │ │                  │
│  └────────────┘  │ │              │ │                  │
└──────────────────┘ └──────────────┘ └──────────────────┘
```

---

## 3. Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| Next.js 14 | React framework with SSR/SSG |
| React 18 | UI component library |
| TypeScript | Type-safe JavaScript |
| Tailwind CSS | Utility-first CSS framework |
| Axios | HTTP client for API calls |
| React Hot Toast | Toast notifications |
| Recharts | Data visualization |
| Framer Motion | Animations |
| Zustand | State management (optional) |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js | HTTP server framework |
| TypeScript | Type-safe backend code |
| PostgreSQL | Relational database |
| pg (node-postgres) | Database driver |
| JWT (jsonwebtoken) | Authentication |
| bcryptjs | Password hashing |
| Multer | File uploads |
| Helmet | Security headers |

### AI/ML
| Technology | Purpose |
|------------|---------|
| Ollama | Local LLM inference |
| Llama 3 / Mistral | Text generation model |
| nomic-embed-text | Text embeddings |
| cosine similarity | Semantic matching |
| Custom NLP pipeline | Resume parsing, skill extraction |

### DevOps & Deployment
| Tool | Purpose |
|------|---------|
| Vercel | Frontend hosting |
| Render | Backend API hosting |
| Supabase / AWS RDS | PostgreSQL hosting |
| Git | Version control |

---

## 4. Data Flow

### Application Submission Flow
```
1. Candidate uploads resume (PDF/DOCX)
2. Resume stored in filesystem
3. AI parses resume → extracts skills, experience, education
4. ATS score calculated
5. Candidate browses and applies for job
6. System checks for duplicate applications
7. AI analyzes resume vs job requirements
8. Match scores calculated (skills, experience, education)
9. Application recorded in database with AI analysis
10. Notification sent to HR
11. Application appears in HR dashboard
```

### AI Ranking Flow
```
1. HR requests AI ranking for a job
2. System fetches all applications for that job
3. For each candidate:
   a. Calculate skill match (40% weight)
   b. Calculate experience match (30% weight)
   c. Calculate education match (20% weight)
   d. Factor in ATS score (10% weight)
4. Candidates sorted by total score
5. Ranked list presented to HR
```

---

## 5. Security Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│  Client App │────▶│  JWT Token  │────▶│  Express.js  │
└─────────────┘     └─────────────┘     └──────────────┘
                          │                      │
                          │  ┌───────────────┐   │
                          └──│Token Validation│   │
                             └───────────────┘   │
                                                 ▼
                                        ┌──────────────┐
                                        │  PostgreSQL   │
                                        └──────────────┘
```

- **Authentication**: JWT-based with access + refresh tokens
- **Authorization**: Role-based (candidate, hr, admin)
- **Password Security**: bcrypt with 12 salt rounds
- **API Security**: Rate limiting, Helmet headers, CORS
- **Input Validation**: express-validator middleware
- **File Upload**: Type checking, size limits (10MB max)

---

## 6. Component Tree

```
App
├── AuthProvider
│   ├── Home Page (Landing)
│   ├── Login Page
│   ├── Register Page
│   ├── Public Jobs Page
│   │
│   ├── Candidate Routes
│   │   ├── Dashboard
│   │   ├── Jobs (Browse + Apply)
│   │   ├── Applications (Track)
│   │   ├── Profile
│   │   ├── Resume Management
│   │   └── AI Features
│   │       ├── Job Recommendations
│   │       ├── Skill Gap Analysis
│   │       ├── Resume Analysis
│   │       └── ATS Insights
│   │
│   ├── HR Routes
│   │   ├── Dashboard
│   │   ├── Job Management (Post/Edit)
│   │   ├── Application Review
│   │   ├── AI Candidate Ranking
│   │   ├── Company Profile
│   │   └── Profile
│   │
│   └── Admin Routes
│       ├── Dashboard
│       ├── User Management
│       ├── Job Management
│       ├── AI Settings
│       └── Profile
│
└── Common Components
    ├── Layout (Navbar + Footer)
    ├── ProtectedRoute
    ├── StatsCard
    ├── Badge components
    └── Form elements
```

---

## 7. Database Entity Relationships

```
users (1) ──── (0..1) candidate_profiles
users (1) ──── (0..1) company_profiles
users (1) ──── (0..N) notifications
users (1) ──── (0..N) audit_logs

candidate_profiles (1) ──── (0..N) resumes
candidate_profiles (1) ──── (0..N) applications
candidate_profiles (1) ──── (0..N) job_recommendations

company_profiles (1) ──── (0..N) jobs

jobs (1) ──── (0..N) applications
jobs (1) ──── (0..N) interviews

applications (1) ──── (0..N) application_status_history
applications (1) ──── (0..1) interviews

resumes (1) ──── (0..N) ai_analysis_cache
jobs (1) ──── (0..N) ai_analysis_cache
```

---

## 8. Performance Considerations

- **Database Indexing**: All foreign keys and frequently queried columns are indexed
- **Connection Pooling**: pg Pool manages database connections efficiently
- **Rate Limiting**: Prevents API abuse
- **File Size Limits**: 10MB max for resumes, 5MB for images
- **Frontend Optimization**: Next.js SSR, lazy loading, image optimization
- **AI Caching**: Analysis results cached to avoid repeated computation
- **Pagination**: All list endpoints support pagination
