# AI Resume Analyzer

A complete, modern, full-stack AI-powered resume analysis platform built with Next.js 15, TypeScript, PostgreSQL, and OpenAI.

## 🌟 Features

- **Real File Upload** — Drag & drop or file picker for PDF and DOCX resumes
- **File Validation** — Frontend and backend validation for type, size, and format
- **PDF Preview** — Inline browser preview for PDF files before upload
- **Upload Progress** — Real XHR-based progress tracking with phase indicators
- **Text Extraction** — PDF parsing via `pdf-parse`, DOCX via `mammoth`
- **AI Analysis** — OpenAI GPT-powered structured resume analysis
- **Resume Score** — Overall score (0-100) with 6-category breakdown
- **Skills Detection** — Categorized skills (Frontend, Backend, Database, Tools, etc.)
- **ATS Analysis** — Keywords and ATS readiness scoring
- **Resume History** — Persistent history with view, download, and delete
- **View & Download** — Direct access to uploaded files from backend storage
- **Responsive Design** — Works on desktop, tablet, and mobile

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL + Drizzle ORM |
| File Upload | Next.js API Routes + Node.js fs |
| PDF Parsing | `pdf-parse` |
| DOCX Parsing | `mammoth` |
| AI Analysis | OpenAI API (configurable) |
| Icons | `lucide-react` |
| IDs | `uuid` |

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── health/route.ts          # Health check
│   │   └── resumes/
│   │       ├── route.ts             # GET all resumes
│   │       ├── upload/route.ts      # POST upload + analyze
│   │       └── [id]/
│   │           ├── route.ts         # GET/DELETE resume
│   │           └── analyze/route.ts # POST re-analyze
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ResumeApp.tsx        # Main app shell with navigation
│   ├── ResumeUploader.tsx   # Upload interface + drag & drop
│   ├── ResumeDashboard.tsx  # Analysis results dashboard
│   ├── ResumeScore.tsx      # Score circle + breakdown
│   ├── SkillsList.tsx       # Categorized skills badges
│   ├── ResumeInfo.tsx       # Candidate profile + experience
│   └── ResumeHistory.tsx    # Upload history list
│
├── db/
│   ├── index.ts             # Drizzle ORM client
│   └── schema.ts            # Database schema
│
├── lib/
│   ├── uploadConfig.ts      # Upload constants and helpers
│   └── services/
│       ├── resumeParser.ts  # PDF + DOCX text extraction
│       └── resumeAnalyzer.ts# AI analysis + fallback
│
└── types/
    └── resume.ts            # TypeScript type definitions
```

## 🚀 Installation & Setup

### Prerequisites

- Node.js 18+
- PostgreSQL
- OpenAI API key (optional — fallback analysis available)

### 1. Clone and Install

```bash
git clone <repository-url>
cd ai-resume-analyzer
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
AI_API_KEY=your_openai_api_key_here
AI_MODEL=gpt-4o-mini
AI_BASE_URL=https://api.openai.com/v1
```

### 3. Database Setup

```bash
npx drizzle-kit push
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Production Build

```bash
npm run build
npm start
```

## 📡 API Documentation

### Upload Resume
```
POST /api/resumes/upload
Content-Type: multipart/form-data

Body: resume (File)
```

**Response:**
```json
{
  "success": true,
  "message": "Resume uploaded and analyzed successfully",
  "resume": {
    "id": "uuid",
    "originalName": "resume.pdf",
    "filename": "resume-uuid.pdf",
    "mimetype": "application/pdf",
    "size": 1234567,
    "url": "/uploads/resumes/resume-uuid.pdf",
    "status": "analyzed",
    "score": 82,
    "analysisResult": { ... }
  }
}
```

### Get All Resumes
```
GET /api/resumes
```

### Get Single Resume
```
GET /api/resumes/:id
```

### Re-analyze Resume
```
POST /api/resumes/:id/analyze
```

### Delete Resume
```
DELETE /api/resumes/:id
```

## 🤖 AI Integration

The AI analyzer sends extracted resume text to the OpenAI API with a structured prompt requesting JSON output covering:
- Resume score (0-100)
- Score breakdown (6 categories)
- Candidate information extraction
- Skills categorization
- Work experience
- Education
- Projects & certifications
- Strengths, weaknesses, recommendations
- ATS keywords

### Fallback Mode

If `AI_API_KEY` is not configured, the system uses regex-based extraction to detect:
- Contact information (email, phone)
- Common technical skills
- Basic score estimate

Set `AI_API_KEY` for full analysis capability.

## 🔒 File Storage

Uploaded files are stored in:
```
public/uploads/resumes/
```

Files are served directly by Next.js from the `public` directory.

Each file receives a UUID-based unique filename to prevent conflicts and collisions.

## ✅ Validation Rules

### Frontend
- Allowed types: PDF, DOCX
- Maximum size: 5MB
- Single file only

### Backend
- MIME type validation
- File extension validation
- File size validation
- Unique filename generation (UUID)
- Filename sanitization

## 🧪 Testing

### Test 1: Valid PDF
1. Open the app
2. Drag a PDF resume onto the upload area
3. Verify preview shows filename + size
4. Click "Analyze Resume"
5. Watch progress indicator
6. Verify dashboard shows analysis, score, and skills

### Test 2: Valid DOCX
Same workflow with a .docx file

### Test 3: Invalid Format
Upload an `.exe`, `.zip`, or `.txt` file → should be rejected immediately

### Test 4: Large File
Upload a file > 5MB → should show size error

### Test 5: History
Go to History tab → all uploaded resumes should persist

### Test 6: View/Download
Click View → opens file in new tab
Click Download → downloads original file
