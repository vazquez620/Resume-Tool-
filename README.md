# Resume Fit Analyzer

A full-stack AI-powered resume analysis tool that scores your resume against job descriptions, provides recruiter-grade feedback, and generates resume inspiration based on job titles.

## Features

- **Resume Analyzer** — Upload a PDF/TXT/DOCX resume and paste a job description. Get a fit score (0-100), verdict, keyword analysis, and 5 recruiter feedback insights.
- **Resume Inspiration** — Enter a job title and get 3 candidate profile archetypes with summaries, bullet points, skills, and tips.
- **History** — Authenticated users can revisit all past analyses.
- **Prompt Injection Protection** — Real-time detection of injection patterns in the JD field; input sanitization before AI calls.

## Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd resume-fit-analyzer
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and fill in:
   - `ANTHROPIC_API_KEY` — Your Anthropic API key
   - `JWT_SECRET` — A long random string for signing JWTs
   - `PORT` — Server port (default: 3001)

4. **Start the development servers**
   ```bash
   npm run dev
   ```
   - Client runs at `http://localhost:5173`
   - Server runs at `http://localhost:3001`

## Project Structure

```
resume-fit-analyzer/
├── client/          # React + Vite + TailwindCSS frontend
├── server/          # Node.js + Express backend
├── database.db      # SQLite database (auto-created on first run)
├── .env.example     # Environment variable template
└── package.json     # Root scripts (concurrently runs both)
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Get JWT token |
| POST | `/api/analyze` | Yes | Analyze resume vs JD |
| POST | `/api/inspire` | No | Get profile archetypes |
| GET | `/api/history` | Yes | List past analyses |
