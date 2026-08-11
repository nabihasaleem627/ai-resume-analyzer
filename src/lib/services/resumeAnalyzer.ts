import OpenAI from "openai";

export interface CandidateInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  title: string;
  summary: string;
  yearsOfExperience: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  gpa?: string;
}

export interface ExperienceEntry {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export interface ProjectEntry {
  name: string;
  description: string;
  technologies: string[];
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  year: string;
}

export interface SkillsMap {
  frontend: string[];
  backend: string[];
  database: string[];
  tools: string[];
  languages: string[];
  cloud: string[];
  other: string[];
}

export interface ScoreBreakdown {
  content: number;
  skills: number;
  experience: number;
  education: number;
  projects: number;
  atsReadiness: number;
}

export interface AnalysisResult {
  score: number;
  scoreBreakdown: ScoreBreakdown;
  candidate: CandidateInfo;
  skills: SkillsMap;
  allSkills: string[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  atsKeywords: string[];
  missingInfo: string[];
}

function buildPrompt(resumeText: string): string {
  return `You are an expert resume analyzer with 15+ years of HR and technical recruiting experience. 
Analyze the following resume text carefully and return a comprehensive JSON analysis.

RESUME TEXT:
"""
${resumeText.substring(0, 8000)}
"""

Return ONLY valid JSON matching this exact structure (no markdown, no explanation):
{
  "score": <integer 0-100 based on overall resume quality>,
  "scoreBreakdown": {
    "content": <integer 0-100>,
    "skills": <integer 0-100>,
    "experience": <integer 0-100>,
    "education": <integer 0-100>,
    "projects": <integer 0-100>,
    "atsReadiness": <integer 0-100>
  },
  "candidate": {
    "name": "<full name or empty string>",
    "email": "<email or empty string>",
    "phone": "<phone or empty string>",
    "location": "<city, country or empty string>",
    "linkedin": "<linkedin url or empty string>",
    "github": "<github url or empty string>",
    "portfolio": "<portfolio url or empty string>",
    "title": "<professional title or empty string>",
    "summary": "<professional summary from resume or empty string>",
    "yearsOfExperience": "<e.g. '3 years' or empty string>"
  },
  "skills": {
    "frontend": ["<skill>"],
    "backend": ["<skill>"],
    "database": ["<skill>"],
    "tools": ["<skill>"],
    "languages": ["<skill>"],
    "cloud": ["<skill>"],
    "other": ["<skill>"]
  },
  "allSkills": ["<all detected skills as flat array>"],
  "education": [
    {
      "degree": "<degree name>",
      "institution": "<institution name>",
      "year": "<graduation year or range>",
      "gpa": "<gpa if mentioned>"
    }
  ],
  "experience": [
    {
      "title": "<job title>",
      "company": "<company name>",
      "duration": "<e.g. 2022 - Present>",
      "description": "<brief description of role>"
    }
  ],
  "projects": [
    {
      "name": "<project name>",
      "description": "<brief description>",
      "technologies": ["<tech used>"]
    }
  ],
  "certifications": [
    {
      "name": "<certification name>",
      "issuer": "<issuing organization>",
      "year": "<year>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "recommendations": ["<actionable recommendation 1>", "<actionable recommendation 2>", "<actionable recommendation 3>"],
  "atsKeywords": ["<important keyword for ATS>"],
  "missingInfo": ["<what is missing from resume>"]
}

Scoring criteria:
- Content (20%): Clarity, completeness, professional writing
- Skills (20%): Relevance, breadth, organization  
- Experience (25%): Relevance, impact, quantified achievements
- Education (15%): Relevance, prestige, completeness
- Projects (10%): Quality, complexity, relevance
- ATS Readiness (10%): Keywords, formatting for ATS systems

Be thorough and accurate. Extract ALL information present in the resume.`;
}

function getFallbackAnalysis(resumeText: string): AnalysisResult {
  // Basic regex-based extraction as fallback
  const emailMatch = resumeText.match(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
  );
  const phoneMatch = resumeText.match(
    /(\+?\d[\d\s\-().]{7,}\d)/
  );
  const linkedinMatch = resumeText.match(
    /linkedin\.com\/in\/[A-Za-z0-9_-]+/i
  );
  const githubMatch = resumeText.match(
    /github\.com\/[A-Za-z0-9_-]+/i
  );

  // Detect common skills
  const skillKeywords = [
    "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "Rust", "PHP", "Ruby",
    "React", "Vue", "Angular", "Next.js", "Nuxt", "Svelte",
    "Node.js", "Express", "Django", "Flask", "Spring", "Laravel",
    "MongoDB", "PostgreSQL", "MySQL", "Redis", "SQLite", "Firebase",
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform",
    "Git", "GitHub", "GitLab", "VS Code", "Linux", "REST", "GraphQL",
    "HTML", "CSS", "SASS", "Tailwind", "Bootstrap",
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "OpenAI"
  ];

  const detectedSkills = skillKeywords.filter(skill =>
    new RegExp(`\\b${skill.replace(".", "\\.")}\\b`, "i").test(resumeText)
  );

  const lines = resumeText.split("\n").filter(l => l.trim().length > 0);
  const possibleName = lines[0]?.trim() || "";

  return {
    score: 65,
    scoreBreakdown: {
      content: 65,
      skills: detectedSkills.length > 5 ? 75 : 55,
      experience: 60,
      education: 65,
      projects: 60,
      atsReadiness: 60,
    },
    candidate: {
      name: possibleName.length < 50 ? possibleName : "",
      email: emailMatch?.[0] || "",
      phone: phoneMatch?.[0] || "",
      location: "",
      linkedin: linkedinMatch?.[0] ? `https://${linkedinMatch[0]}` : "",
      github: githubMatch?.[0] ? `https://${githubMatch[0]}` : "",
      portfolio: "",
      title: "",
      summary: "",
      yearsOfExperience: "",
    },
    skills: {
      frontend: detectedSkills.filter(s =>
        ["React", "Vue", "Angular", "HTML", "CSS", "SASS", "Tailwind", "Bootstrap", "Next.js", "Svelte", "Nuxt"].includes(s)
      ),
      backend: detectedSkills.filter(s =>
        ["Node.js", "Express", "Django", "Flask", "Spring", "Laravel", "REST", "GraphQL"].includes(s)
      ),
      database: detectedSkills.filter(s =>
        ["MongoDB", "PostgreSQL", "MySQL", "Redis", "SQLite", "Firebase"].includes(s)
      ),
      tools: detectedSkills.filter(s =>
        ["Git", "GitHub", "GitLab", "VS Code", "Docker", "Kubernetes", "Linux"].includes(s)
      ),
      languages: detectedSkills.filter(s =>
        ["JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "Rust", "PHP", "Ruby"].includes(s)
      ),
      cloud: detectedSkills.filter(s =>
        ["AWS", "Azure", "GCP", "Terraform"].includes(s)
      ),
      other: detectedSkills.filter(s =>
        ["Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "OpenAI"].includes(s)
      ),
    },
    allSkills: detectedSkills,
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    strengths: [
      "Resume contains relevant technical content",
      detectedSkills.length > 0 ? `${detectedSkills.length} technical skills detected` : "Technical skills present",
    ],
    weaknesses: [
      "AI analysis unavailable - basic extraction used",
      "Consider adding more quantified achievements",
    ],
    recommendations: [
      "Configure AI_API_KEY for detailed analysis",
      "Add measurable results to work experience",
      "Include a concise professional summary",
    ],
    atsKeywords: detectedSkills.slice(0, 10),
    missingInfo: ["AI analysis required for complete extraction"],
  };
}

export async function analyzeResume(resumeText: string): Promise<AnalysisResult> {
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const baseURL = process.env.AI_BASE_URL || "https://api.openai.com/v1";

  if (!apiKey || apiKey.trim() === "") {
    console.warn("[ResumeAnalyzer] No AI_API_KEY configured. Using fallback analysis.");
    return getFallbackAnalysis(resumeText);
  }

  try {
    const client = new OpenAI({
      apiKey,
      baseURL,
    });

    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: "user",
          content: buildPrompt(resumeText),
        },
      ],
      temperature: 0.3,
      max_tokens: 4000,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from AI");
    }

    // Strip markdown code blocks if present
    const cleaned = content
      .replace(/```json\n?/gi, "")
      .replace(/```\n?/g, "")
      .trim();

    const parsed = JSON.parse(cleaned) as AnalysisResult;

    // Validate required fields
    if (typeof parsed.score !== "number") {
      throw new Error("Invalid AI response: missing score");
    }

    return parsed;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(`[ResumeAnalyzer] AI analysis failed: ${message}`);

    // Check if it's a JSON parse error - return fallback
    return getFallbackAnalysis(resumeText);
  }
}
