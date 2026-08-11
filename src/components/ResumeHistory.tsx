"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText,
  FileIcon,
  Download,
  Eye,
  Trash2,
  Upload,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { ResumeRecord } from "@/types/resume";

interface Props {
  onView: (resume: ResumeRecord) => void;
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
  });
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null || score === undefined) {
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
        No score
      </span>
    );
  }
  const color =
    score >= 80
      ? "bg-emerald-100 text-emerald-700"
      : score >= 60
      ? "bg-amber-100 text-amber-700"
      : "bg-red-100 text-red-700";

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
      Score: {score}/100
    </span>
  );
}

export default function ResumeHistory({ onView, onNewUpload }: Props) {
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchResumes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/resumes");
      const data = (await res.json()) as {
        success: boolean;
        resumes?: ResumeRecord[];
        error?: string;
      };
      if (data.success && data.resumes) {
        setResumes(data.resumes);
      } else {
        setError(data.error || "Failed to load resume history");
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { success: boolean; error?: string };
      if (data.success) {
        setResumes((prev) => prev.filter((r) => r.id !== id));
      }
    } catch {
      console.error("Delete failed");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleView = (resume: ResumeRecord) => {
    window.open(resume.url, "_blank");
  };

  const handleDownload = (resume: ResumeRecord) => {
    const link = document.createElement("a");
    link.href = resume.url;
    link.download = resume.originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            <p className="text-slate-500">Loading resume history...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resume History</h1>
          <p className="text-slate-500 mt-1">
            {resumes.length} resume{resumes.length !== 1 ? "s" : ""} uploaded
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchResumes}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={onNewUpload}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
          >
            <Upload className="w-4 h-4" />
            New Upload
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-800">Error loading history</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!error && resumes.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            No resumes yet
          </h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-6">
            Upload your first resume to get an AI-powered analysis of your
            skills and experience.
          </p>
          <button
            onClick={onNewUpload}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload Your Resume
          </button>
        </div>
      )}

      {/* Resume List */}
      {resumes.length > 0 && (
        <div className="space-y-4">
          {resumes.map((resume) => {
            const isPDF = resume.mimetype === "application/pdf";
            const isDeleting = deletingId === resume.id;
            const isConfirmingDelete = confirmDeleteId === resume.id;

            return (
              <div
                key={resume.id}
                className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all ${
                  isDeleting ? "opacity-50" : ""
                }`}
              >
                <div className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* File Icon */}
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

                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-wrap">
                        <p className="font-semibold text-slate-900 truncate">
                          {resume.originalName}
                        </p>
                        <ScoreBadge score={resume.score} />
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            resume.status === "analyzed"
                              ? "bg-emerald-50 text-emerald-600"
                              : resume.status === "parsed"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-slate-50 text-slate-600"
                          }`}
                        >
                          {resume.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {isPDF ? "PDF" : "DOCX"} •{" "}
                        {formatBytes(resume.size)} •{" "}
                        {formatDate(resume.createdAt)}
                      </p>

                      {/* Analysis preview */}
                      {resume.analysisResult && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {(
                            (resume.analysisResult as { allSkills?: string[] })
                              .allSkills || []
                          )
                            .slice(0, 5)
                            .map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs"
                              >
                                {skill}
                              </span>
                            ))}
                          {((resume.analysisResult as { allSkills?: string[] }).allSkills || []).length > 5 && (
                            <span className="text-xs text-slate-400">
                              +{((resume.analysisResult as { allSkills?: string[] }).allSkills || []).length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {resume.analysisResult && (
                        <button
                          onClick={() => onView(resume)}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium transition-colors"
                        >
                          Analysis
                        </button>
                      )}
                      <button
                        onClick={() => handleView(resume)}
                        title="View Resume"
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(resume)}
                        title="Download Resume"
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      {!isConfirmingDelete ? (
                        <button
                          onClick={() => setConfirmDeleteId(resume.id)}
                          title="Delete Resume"
                          disabled={isDeleting}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(resume.id)}
                            disabled={isDeleting}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium transition-colors"
                          >
                            {isDeleting ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              "Confirm"
                            )}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 border border-slate-300 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
