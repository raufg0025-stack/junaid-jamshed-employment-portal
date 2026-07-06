# Deployment Guide

## Junaid Jamshed AI-Powered Employment Portal

---

## 1. Prerequisites

### Required Software
- **Node.js** v18+ (LTS recommended)
- **npm** v9+ or **yarn** v1.22+
- **PostgreSQL** 14+
- **Git**
- **Ollama** (for AI features, optional for basic functionality)

### Recommended Tools
- **VSCode** with TypeScript, ESLint, and Tailwind CSS extensions
- **Postman** or **Insomnia** for API testing
- **pgAdmin** or **DBeaver** for database management

---

## 2. Local Development Setup

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd junaid-jamshed-employment-portal
```

### Step 2: Database Setup

1. Install PostgreSQL and create database:
```sql
CREATE DATABASE jj_employment_portal;
```

2. Run the schema file:
```bash
psql -U postgres -d jj_employment_portal -f database/schema.sql
```

### Step 3: Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev
```

**Environment Variables (.env):**
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/jj_employment_portal
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key
OLLAMA_BASE_URL=http://localhost:11434
FRONTEND_URL=http://localhost:3000
```

### Step 4: Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`.

### Step 5: AI Setup (Optional)

1. Install Ollama: https://ollama.ai
2. Pull the required models:
```bash
ollama pull llama3
ollama pull nomic-embed-text
```

---

## 3. Production Deployment

### Frontend Deployment (Vercel)

1. Push code to GitHub repository
2. Connect repository to Vercel
3. Configure environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_API_URL` = `https://your-backend-url.com/api`
4. Deploy

### Backend Deployment (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. Add environment variables in Render dashboard
5. Deploy

### Database Deployment (Supabase)

1. Create a Supabase account and project
2. Get your PostgreSQL connection string
3. Run `database/schema.sql` in Supabase SQL editor
4. Update DATABASE_URL in backend environment variables

---

## 4. Docker Deployment

### Docker Compose

Create a `docker-compose.yml` at the root:

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: jj_employment_portal
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: yourpassword
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      DATABASE_URL: postgresql://postgres:yourpassword@postgres:5432/jj_employment_portal
      JWT_SECRET: production-jwt-secret
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:5000/api
    depends_on:
      - backend

volumes:
  postgres_data:
```

---

## 5. Testing Plan

### Unit Tests
- Backend: Jest with ts-jest
- Run: `cd backend && npm test`
- Test files: `*.test.ts` alongside source files

### API Testing
```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test@123","first_name":"Test","last_name":"User"}'
```

### Frontend Testing
- Manual testing through browser
- Responsive design testing at various breakpoints
- Cross-browser testing (Chrome, Firefox, Safari, Edge)

### User Acceptance Testing
1. Candidate Flow:
   - Register as candidate
   - Complete profile
   - Upload resume
   - Browse and apply for jobs
   - Track application status

2. HR Flow:
   - Register as HR
   - Complete company profile
   - Post a job
   - Review applications
   - Update application status
   - Use AI ranking

3. Admin Flow:
   - Login as admin
   - View dashboard
   - Manage users
   - Monitor system

---

## 6. AI Integration Testing

1. **Ollama Connection Test:**
```bash
curl http://localhost:11434/api/generate -d '{
  "model": "llama3",
  "prompt": "Hello",
  "stream": false
}'
```

2. **Embedding Test:**
```bash
curl http://localhost:11434/api/embeddings -d '{
  "model": "nomic-embed-text",
  "prompt": "Test text"
}'
```

---

## 7. Troubleshooting

### Common Issues

**Database Connection Failed:**
- Verify PostgreSQL is running: `psql -U postgres -c "SELECT 1"`
- Check DATABASE_URL in .env
- Ensure database exists

**Ollama Not Responding:**
- Verify Ollama is running: `ollama list`
- Check OLLAMA_BASE_URL in .env
- Ensure model is downloaded: `ollama pull llama3`

**CORS Errors:**
- Verify FRONTEND_URL in backend .env
- Check CORS configuration in app.ts

**JWT Token Issues:**
- Clear browser localStorage
- Re-login to get fresh tokens
- Verify JWT_SECRET is consistent

---

## 8. Performance Optimization

### Frontend
- Enable Next.js ISR for job listings
- Lazy load heavy components
- Optimize images with next/image
- Use React.memo for expensive renders

### Backend
- Enable database connection pooling
- Add Redis caching for AI results
- Implement request compression
- Use database indexes effectively

### Database
- Regular VACUUM ANALYZE
- Monitor slow queries
- Archive old applications
- Partition large tables if needed

---

## 9. Monitoring

### Health Check Endpoint
```bash
GET /api/health
Response: {"status": "ok", "timestamp": "...", "uptime": 12345}
```

### Logs
- Backend logs: Console output (production: use Winston or Pino)
- Database logs: PostgreSQL logs
- Frontend logs: Browser console + Vercel analytics

### Alerts
- Server down: UptimeRobot or similar
- Database connection failures
- AI service unavailability
- High error rates

---

## 10. Security Checklist

- [ ] JWT tokens expire after 7 days
- [ ] Passwords hashed with bcrypt (12 rounds)
- [ ] API rate limiting enabled
- [ ] CORS configured for specific origins
- [ ] Helmet security headers active
- [ ] File upload size and type validation
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (React default)
- [ ] Environment variables for secrets
- [ ] HTTPS in production
