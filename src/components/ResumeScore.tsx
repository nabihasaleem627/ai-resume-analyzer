"use client";

import { useEffect, useRef } from "react";
import { ScoreBreakdown } from "@/types/resume";

interface Props {
  score: number;
  breakdown: ScoreBreakdown;
}

function getScoreLabel(score: number): { label: string; color: string } {
  if (score >= 90) return { label: "Exceptional", color: "text-emerald-600" };
  if (score >= 80) return { label: "Strong Resume", color: "text-indigo-600" };
  if (score >= 70) return { label: "Good Resume", color: "text-blue-600" };
  if (score >= 60) return { label: "Needs Improvement", color: "text-amber-600" };
  return { label: "Requires Work", color: "text-red-600" };
}

function getScoreRingColor(score: number): string {
  if (score >= 80) return "#6366f1"; // indigo
  if (score >= 70) return "#3b82f6"; // blue
  if (score >= 60) return "#f59e0b"; // amber
  return "#ef4444"; // red
}

function getBarColor(value: number): string {
  if (value >= 80) return "bg-indigo-500";
  if (value >= 70) return "bg-blue-500";
  if (value >= 60) return "bg-amber-500";
  return "bg-red-500";
}

const CIRCUMFERENCE = 2 * Math.PI * 45; // radius = 45

export default function ResumeScore({ score, breakdown }: Props) {
  const circleRef = useRef<SVGCircleElement>(null);
  const { label, color } = getScoreLabel(score);

  useEffect(() => {
    if (circleRef.current) {
      const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;
      circleRef.current.style.strokeDashoffset = String(offset);
    }
  }, [score]);

  const categories = [
    { key: "content", label: "Content", value: breakdown.content },
    { key: "skills", label: "Skills", value: breakdown.skills },
    { key: "experience", label: "Experience", value: breakdown.experience },
    { key: "education", label: "Education", value: breakdown.education },
    { key: "projects", label: "Projects", value: breakdown.projects },
    { key: "atsReadiness", label: "ATS Readiness", value: breakdown.atsReadiness },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-900">Resume Score</h2>
        <p className="text-sm text-slate-500 mt-1">
          AI-powered evaluation across 6 categories
        </p>
      </div>

      <div className="p-6">
        {/* Main Score Circle */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-40 h-40">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 100 100"
            >
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="8"
              />
              {/* Score arc */}
              <circle
                ref={circleRef}
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={getScoreRingColor(score)}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE}
                style={{
                  transition: "stroke-dashoffset 1.5s ease-out",
                }}
              />
            </svg>
            {/* Score text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-slate-900 leading-none">
                {score}
              </span>
              <span className="text-sm text-slate-400 font-medium">/100</span>
            </div>
          </div>

          <p className={`text-lg font-bold mt-3 ${color}`}>{label}</p>
          <p className="text-sm text-slate-500 mt-1">Overall Resume Score</p>
        </div>

        {/* Score Breakdown */}
        <div className="space-y-4">
          {categories.map((cat) => (
            <div key={cat.key}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-slate-700">
                  {cat.label}
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {cat.value}/100
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${getBarColor(cat.value)} transition-all duration-700`}
                  style={{ width: `${cat.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
