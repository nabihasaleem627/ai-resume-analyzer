"use client";

import { useState } from "react";
import {
  Download,
  Eye,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Target,
  FileText,
  FileIcon,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { ResumeRecord, AnalysisResult } from "@/types/resume";
import ResumeScore from "./ResumeScore";
import SkillsList from "./SkillsList";
import ResumeInfo from "./ResumeInfo";

interface Props {
  resume: ResumeRecord;
  onNewUpload: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ResumeDashboard({ resume, onNewUpload }: Props) {
  const [reanalyzing, setReanalyzing] = useState(false);
  const [currentResume, setCurrentResume] = useState<ResumeRecord>(resume);
  const [reanalysisError, setReanalysisError] = useState<string | null>(null);

  const analysis = currentResume.analysisResult as AnalysisResult | null;
  const isPDF = currentResume.mimetype === "application/pdf";

  const handleReanalyze = async () => {
    setReanalyzing(true);
    setReanalysisError(null);
    try {
      const res = await fetch(`/api/resumes/${currentResume.id}/analyze`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        success: boolean;
        analysisResult?: AnalysisResult;
        error?: string;
      };
      if (data.success && data.analysisResult) {
        setCurrentResume((prev) => ({
          ...prev,
          analysisResult: data.analysisResult!,
          score: data.analysisResult!.score,
          status: "analyzed",
        }));
        // Update session storage
        sessionStorage.setItem(
          "currentResume",
          JSON.stringify({
            ...currentResume,
            analysisResult: data.analysisResult,
            score: data.analysisResult.score,
          })
        );
      } else {
        setReanalysisError(data.error || "Re-analysis failed");
      }
    } catch {
      setReanalysisError("Network error. Please try again.");
    } finally {
      setReanalyzing(false);
    }
  };

  const handleView = () => {
    window.open(currentResume.url, "_blank");
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = currentResume.url;
    link.download = currentResume.originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto fade-in">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resume Analysis</h1>
          <p className="text-slate-500 mt-1">
            AI-powered analysis of your resume
          </p>
        </div>
        <button
          onClick={onNewUpload}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
        >
          <Upload className="w-4 h-4" />
          Upload New Resume
        </button>
      </div>

      {/* Resume File Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isPDF ? "bg-red-100" : "bg-blue-100"
              }`}
            >
              {isPDF ? (
                <FileText className="w-6 h-6 text-red-600" />
              ) : (
                <FileIcon className="w-6 h-6 text-blue-600" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 truncate">
                {currentResume.originalName}
              </p>
              <p className="text-sm text-slate-500">
                {isPDF ? "PDF" : "DOCX"} •{" "}
                {formatBytes(currentResume.size)} •{" "}
                {formatDate(currentResume.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                currentResume.status === "analyzed"
                  ? "bg-emerald-100 text-emerald-700"
                  : currentResume.status === "parsed"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {currentResume.status === "analyzed"
                ? "✓ Analyzed"
                : currentResume.status === "parsed"
                ? "⚡ Parsed"
                : "📤 Uploaded"}
            </span>
            <button
              onClick={handleView}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-4 h-4" />
              View
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>
      </div>

      {/* Parse Error */}
      {currentResume.parseError && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800">Text Extraction Issue</p>
            <p className="text-sm text-amber-600 mt-1">{currentResume.parseError}</p>
          </div>
        </div>
      )}

      {/* No Analysis State */}
      {!analysis && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 mb-6 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            Analysis Unavailable
          </h3>
          <p className="text-slate-500 max-w-md mx-auto mb-6">
            {currentResume.analysisError ||
              "We uploaded your resume, but couldn't complete the AI analysis. Your resume is safely stored."}
          </p>
          {reanalysisError && (
            <p className="text-sm text-red-600 mb-4">{reanalysisError}</p>
          )}
          <button
            onClick={handleReanalyze}
            disabled={reanalyzing}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors mx-auto disabled:opacity-50"
          >
            {reanalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Try Analysis Again
              </>
            )}
          </button>
        </div>
      )}

      {/* Analysis Content */}
      {analysis && (
        <>
          {/* Candidate Hero */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 mb-6 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <p className="text-indigo-200 text-sm font-medium mb-1">Candidate Profile</p>
                <h2 className="text-2xl font-bold">
                  {analysis.candidate?.name || "Resume Candidate"}
                </h2>
                {analysis.candidate?.title && (
                  <p className="text-indigo-200 mt-1">{analysis.candidate.title}</p>
                )}
                {analysis.candidate?.yearsOfExperience && (
                  <p className="text-indigo-300 text-sm mt-1">
                    {analysis.candidate.yearsOfExperience} of experience
                  </p>
                )}
              </div>
              <div className="text-center sm:text-right">
                <div className="inline-flex flex-col items-center bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4">
                  <span className="text-4xl font-bold">{analysis.score}</span>
                  <span className="text-indigo-200 text-sm">/100</span>
                  <span className="text-white text-xs font-medium mt-1 bg-white/20 px-2 py-0.5 rounded-full">
                    Resume Score
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-1 space-y-6">
              {/* Score Component */}
              {analysis.scoreBreakdown && (
                <ResumeScore
                  score={analysis.score}
                  breakdown={analysis.scoreBreakdown}
                />
              )}

              {/* ATS Keywords */}
              {analysis.atsKeywords && analysis.atsKeywords.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900">ATS Keywords</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Important keywords for Applicant Tracking Systems
                    </p>
                  </div>
                  <div className="p-5 flex flex-wrap gap-2">
                    {analysis.atsKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Info */}
              {analysis.missingInfo && analysis.missingInfo.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900">Missing Information</h3>
                  </div>
                  <div className="p-5 space-y-2">
                    {analysis.missingInfo.map((item, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 flex-shrink-0" />
                        <p className="text-sm text-slate-600">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Skills */}
              {analysis.skills && (
                <SkillsList
                  skills={analysis.skills}
                  allSkills={analysis.allSkills || []}
                />
              )}

              {/* Resume Info */}
              {analysis.candidate && (
                <ResumeInfo
                  candidate={analysis.candidate}
                  education={analysis.education || []}
                  experience={analysis.experience || []}
                  projects={analysis.projects || []}
                  certifications={analysis.certifications || []}
                />
              )}

              {/* Strengths */}
              {analysis.strengths && analysis.strengths.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Strengths</h2>
                  </div>
                  <div className="p-6 space-y-3">
                    {analysis.strengths.map((strength, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <p className="text-slate-700">{strength}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Weaknesses */}
              {analysis.weaknesses && analysis.weaknesses.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Areas to Improve
                    </h2>
                  </div>
                  <div className="p-6 space-y-3">
                    {analysis.weaknesses.map((weakness, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <p className="text-slate-700">{weakness}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {analysis.recommendations && analysis.recommendations.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <Lightbulb className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      AI Recommendations
                    </h2>
                  </div>
                  <div className="p-6 space-y-4">
                    {analysis.recommendations.map((rec, i) => (
                      <div key={i} className="flex items-start gap-4">
                        <div className="w-7 h-7 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {i + 1}
                        </div>
                        <p className="text-slate-700 pt-0.5">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="bg-slate-900 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Target className="w-6 h-6 text-indigo-400" />
                  <h3 className="font-bold text-white">Your Resume</h3>
                </div>
                <p className="text-slate-400 text-sm mb-5">
                  Access your uploaded resume directly from backend storage.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleView}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-xl font-medium transition-colors border border-white/20"
                  >
                    <Eye className="w-5 h-5" />
                    View Resume
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl font-medium transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Download Resume
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
