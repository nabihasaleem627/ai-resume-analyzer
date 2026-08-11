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

export interface ResumeRecord {
  id: string;
  originalName: string;
  filename: string;
  mimetype: string;
  size: number;
  url: string;
  score: number | null;
  status: string;
  analysisResult: AnalysisResult | null;
  createdAt: string;
  parseError?: string;
  analysisError?: string;
}

export type UploadState =
  | "idle"
  | "validating"
  | "uploading"
  | "processing"
  | "success"
  | "error";
