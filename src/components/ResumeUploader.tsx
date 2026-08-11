"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  FileText,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  FileIcon,
} from "lucide-react";
import { ResumeRecord, UploadState } from "@/types/resume";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
];
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".doc"];

interface Props {
  onComplete: (resume: ResumeRecord) => void;
}

interface ValidationError {
  message: string;
  detail?: string;
}

function validateFile(file: File): ValidationError | null {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();

  if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      message: "Unsupported file format",
      detail: "Please upload a PDF or DOCX resume.",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      message: "File too large",
      detail: `Maximum size is 5MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`,
    };
  }

  if (file.size === 0) {
    return {
      message: "Empty file",
      detail: "The selected file appears to be empty.",
    };
  }

  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function getFileIcon(mimetype: string) {
  if (mimetype === "application/pdf") {
    return (
      <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
        <FileText className="w-6 h-6 text-red-600" />
      </div>
    );
  }
  return (
    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
      <FileIcon className="w-6 h-6 text-blue-600" />
    </div>
  );
}

export default function ResumeUploader({ onComplete }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<ValidationError | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    setValidationError(null);
    setUploadError(null);
    setUploadState("idle");
    setUploadProgress(0);

    const error = validateFile(file);
    if (error) {
      setValidationError(error);
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);

      const files = e.dataTransfer.files;
      if (files.length === 0) return;
      if (files.length > 1) {
        setValidationError({
          message: "Multiple files",
          detail: "Please upload one resume at a time.",
        });
        return;
      }

      handleFileSelect(files[0]);
    },
    [handleFileSelect]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setValidationError(null);
    setUploadError(null);
    setUploadState("idle");
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const simulateProgress = (start: number, end: number, duration: number) => {
    const steps = 20;
    const increment = (end - start) / steps;
    const interval = duration / steps;
    let current = start;

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    progressIntervalRef.current = setInterval(() => {
      current += increment + Math.random() * (increment * 0.3);
      if (current >= end) {
        current = end;
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      }
      setUploadProgress(Math.min(Math.round(current), end));
    }, interval);
  };

  const handleUpload = async () => {
    if (!selectedFile || uploadState === "uploading" || uploadState === "processing") return;

    setUploadState("uploading");
    setUploadError(null);
    setUploadProgress(0);
    setStatusMessage("Uploading resume...");

    // Simulate upload progress 0 → 40%
    simulateProgress(0, 40, 1500);

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      // Use XMLHttpRequest for real progress tracking
      const xhr = new XMLHttpRequest();

      const uploadPromise = new Promise<ResumeRecord>((resolve, reject) => {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 40);
            setUploadProgress(percent);
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText) as {
                success: boolean;
                resume: ResumeRecord;
                error?: string;
              };
              if (data.success) {
                resolve(data.resume);
              } else {
                reject(new Error(data.error || "Upload failed"));
              }
            } catch {
              reject(new Error("Invalid response from server"));
            }
          } else {
            try {
              const data = JSON.parse(xhr.responseText) as { error?: string };
              reject(new Error(data.error || `Server error: ${xhr.status}`));
            } catch {
              reject(new Error(`Server error: ${xhr.status}`));
            }
          }
        };

        xhr.onerror = () => reject(new Error("Network error. Please check your connection."));
        xhr.ontimeout = () => reject(new Error("Upload timed out. Please try again."));
        xhr.timeout = 120000; // 2 minutes

        xhr.open("POST", "/api/resumes/upload");
        xhr.send(formData);
      });

      // Transition: upload done → parsing phase
      setUploadProgress(45);
      setStatusMessage("Extracting resume text...");
      simulateProgress(45, 70, 2000);

      const resume = await uploadPromise;

      // Transition: parsing → analyzing
      setUploadProgress(72);
      setStatusMessage("AI analyzing your resume...");
      simulateProgress(72, 95, 3000);

      await new Promise((r) => setTimeout(r, 500));

      setUploadProgress(100);
      setStatusMessage("Analysis complete!");
      setUploadState("success");

      // Show success briefly then navigate
      await new Promise((r) => setTimeout(r, 1000));
      onComplete(resume);
    } catch (err) {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      const message = err instanceof Error ? err.message : "Upload failed";
      setUploadError(message);
      setUploadState("error");
      setUploadProgress(0);
    }
  };

  const getProgressColor = () => {
    if (uploadState === "success") return "bg-emerald-500";
    if (uploadState === "error") return "bg-red-500";
    return "bg-indigo-600";
  };

  const getStatusLabel = () => {
    if (uploadState === "success") return "Complete!";
    if (uploadProgress < 45) return "Uploading...";
    if (uploadProgress < 72) return "Extracting text...";
    return "AI analyzing...";
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
          AI-Powered Resume Analysis
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4 leading-tight">
          AI Resume Analyzer
        </h1>
        <p className="text-lg text-slate-600 max-w-xl mx-auto">
          Upload your resume and get an instant analysis of your skills,
          profile, and resume quality.
        </p>
      </div>

      {/* Upload Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Upload Area */}
        {!selectedFile && uploadState === "idle" && (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative flex flex-col items-center justify-center p-16 cursor-pointer
              border-2 border-dashed rounded-2xl m-6 transition-all duration-200
              ${
                dragOver
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50"
              }
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc"
              onChange={handleFileInput}
              className="hidden"
            />

            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all ${
                dragOver ? "bg-indigo-100 scale-110" : "bg-slate-100"
              }`}
            >
              <Upload
                className={`w-10 h-10 transition-all ${
                  dragOver ? "text-indigo-600" : "text-slate-400"
                }`}
              />
            </div>

            <h3 className="text-xl font-semibold text-slate-800 mb-2">
              {dragOver ? "Drop your resume here" : "Drag & Drop Your Resume"}
            </h3>
            <p className="text-slate-500 mb-6">
              {dragOver ? "Release to upload" : "or"}
            </p>

            {!dragOver && (
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm">
                Choose Resume
              </button>
            )}

            <p className="mt-6 text-sm text-slate-400">
              PDF or DOCX • Maximum 5 MB
            </p>
          </div>
        )}

        {/* Validation Error */}
        {validationError && !selectedFile && (
          <div className="mx-6 mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">{validationError.message}</p>
              {validationError.detail && (
                <p className="text-sm text-red-600 mt-1">{validationError.detail}</p>
              )}
            </div>
            <button
              onClick={() => setValidationError(null)}
              className="ml-auto text-red-400 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* File Preview */}
        {selectedFile && uploadState !== "uploading" && uploadState !== "processing" && uploadState !== "success" && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Resume Preview</h3>
              <button
                onClick={handleRemove}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* File Info Card */}
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-4">
              {getFileIcon(selectedFile.type)}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  {selectedFile.type === "application/pdf" ? "PDF" : "DOCX"} •{" "}
                  {formatBytes(selectedFile.size)}
                </p>
              </div>
            </div>

            {/* PDF Inline Preview */}
            {selectedFile.type === "application/pdf" && (
              <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <div className="p-2 bg-slate-100 border-b border-slate-200 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-red-500" />
                  <span className="text-xs text-slate-600 font-medium">PDF Preview</span>
                </div>
                <iframe
                  src={URL.createObjectURL(selectedFile) + "#toolbar=0"}
                  className="w-full h-64"
                  title="Resume Preview"
                />
              </div>
            )}

            {/* DOCX Preview Card */}
            {selectedFile.type !== "application/pdf" && (
              <div className="mb-4 p-6 bg-blue-50 border border-blue-200 rounded-xl text-center">
                <FileIcon className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                <p className="text-sm text-blue-700 font-medium">
                  Word Document Preview
                </p>
                <p className="text-xs text-blue-500 mt-1">
                  Document preview not available in browser. Content will be
                  extracted on upload.
                </p>
              </div>
            )}

            {/* Upload Error */}
            {uploadError && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Upload failed</p>
                  <p className="text-sm text-red-600 mt-1">{uploadError}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleRemove}
                className="flex-1 sm:flex-none px-6 py-3 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
              >
                Remove
              </button>
              <button
                onClick={handleUpload}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Analyze Resume</span>
              </button>
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {(uploadState === "uploading" || uploadState === "processing" || uploadState === "success") && (
          <div className="p-6 fade-in">
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6">
              {getFileIcon(selectedFile?.type || "")}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800 truncate">
                  {selectedFile?.name}
                </p>
                <p className="text-sm text-slate-500">
                  {formatBytes(selectedFile?.size || 0)}
                </p>
              </div>
            </div>

            {uploadState === "success" ? (
              <div className="flex flex-col items-center py-4">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600" />
                </div>
                <p className="text-lg font-semibold text-slate-800">
                  Analysis Complete!
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Redirecting to your dashboard...
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                    <span className="text-sm font-medium text-slate-700">
                      {statusMessage || getStatusLabel()}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-indigo-600">
                    {uploadProgress}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 rounded-full h-3 mb-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getProgressColor()}`}
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>

                {/* Phase indicators */}
                <div className="flex justify-between mt-4">
                  {[
                    { label: "Upload", threshold: 0 },
                    { label: "Extract", threshold: 45 },
                    { label: "Analyze", threshold: 72 },
                    { label: "Complete", threshold: 98 },
                  ].map((phase) => (
                    <div key={phase.label} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-3 h-3 rounded-full transition-colors ${
                          uploadProgress >= phase.threshold
                            ? "bg-indigo-600"
                            : "bg-slate-200"
                        }`}
                      />
                      <span
                        className={`text-xs ${
                          uploadProgress >= phase.threshold
                            ? "text-indigo-600 font-medium"
                            : "text-slate-400"
                        }`}
                      >
                        {phase.label}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Empty state / drop again after error */}
        {validationError && !selectedFile && (
          <div className="p-6 pt-0">
            <button
              onClick={() => {
                setValidationError(null);
                fileInputRef.current?.click();
              }}
              className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors text-sm font-medium"
            >
              Try another file
            </button>
          </div>
        )}
      </div>

      {/* Features grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
        {[
          {
            icon: "🔍",
            title: "Deep Analysis",
            desc: "AI extracts and evaluates all resume sections",
          },
          {
            icon: "📊",
            title: "Resume Score",
            desc: "Get a detailed score across 6 key categories",
          },
          {
            icon: "💡",
            title: "Smart Tips",
            desc: "Receive personalized improvement recommendations",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="bg-white rounded-xl p-5 border border-slate-200 flex items-start gap-4"
          >
            <span className="text-2xl">{f.icon}</span>
            <div>
              <p className="font-semibold text-slate-800 text-sm">{f.title}</p>
              <p className="text-xs text-slate-500 mt-1">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
