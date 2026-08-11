"use client";

import { useState, useEffect } from "react";
import { FileText, Sparkles, History, Upload } from "lucide-react";
import ResumeUploader from "./ResumeUploader";
import ResumeDashboard from "./ResumeDashboard";
import ResumeHistory from "./ResumeHistory";
import { ResumeRecord } from "@/types/resume";

type AppView = "upload" | "dashboard" | "history";

export default function ResumeApp() {
  const [view, setView] = useState<AppView>("upload");
  const [currentResume, setCurrentResume] = useState<ResumeRecord | null>(null);
  const [historyKey, setHistoryKey] = useState(0);

  // Load from localStorage if coming back to dashboard
  useEffect(() => {
    const saved = sessionStorage.getItem("currentResume");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as ResumeRecord;
        setCurrentResume(parsed);
        setView("dashboard");
      } catch {
        sessionStorage.removeItem("currentResume");
      }
    }
  }, []);

  const handleAnalysisComplete = (resume: ResumeRecord) => {
    setCurrentResume(resume);
    sessionStorage.setItem("currentResume", JSON.stringify(resume));
    setView("dashboard");
    setHistoryKey((k) => k + 1);
  };

  const handleNewUpload = () => {
    setCurrentResume(null);
    sessionStorage.removeItem("currentResume");
    setView("upload");
  };

  const handleViewFromHistory = (resume: ResumeRecord) => {
    setCurrentResume(resume);
    setView("dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={handleNewUpload}
            >
              <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-900">
                  AI Resume
                </span>
                <span className="text-lg font-bold text-indigo-600">
                  {" "}Analyzer
                </span>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex items-center gap-1">
              <button
                onClick={handleNewUpload}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  view === "upload"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Upload</span>
              </button>

              {currentResume && (
                <button
                  onClick={() => setView("dashboard")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    view === "dashboard"
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="hidden sm:inline">Analysis</span>
                </button>
              )}

              <button
                onClick={() => setView("history")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  view === "history"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === "upload" && (
          <ResumeUploader onComplete={handleAnalysisComplete} />
        )}
        {view === "dashboard" && currentResume && (
          <ResumeDashboard
            resume={currentResume}
            onNewUpload={handleNewUpload}
          />
        )}
        {view === "history" && (
          <ResumeHistory
            key={historyKey}
            onView={handleViewFromHistory}
            onNewUpload={handleNewUpload}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-slate-500">
            AI Resume Analyzer — Upload, analyze, and improve your resume with
            AI
          </p>
        </div>
      </footer>
    </div>
  );
}
