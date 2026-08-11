"use client";

import { Code, Database, Server, Wrench, Globe, Cloud, Layers } from "lucide-react";
import { SkillsMap } from "@/types/resume";

interface Props {
  skills: SkillsMap;
  allSkills: string[];
}

const CATEGORY_CONFIG = [
  {
    key: "languages" as keyof SkillsMap,
    label: "Programming Languages",
    icon: Code,
    color: "bg-purple-100 text-purple-700 border-purple-200",
    headerColor: "text-purple-700",
  },
  {
    key: "frontend" as keyof SkillsMap,
    label: "Frontend",
    icon: Globe,
    color: "bg-indigo-100 text-indigo-700 border-indigo-200",
    headerColor: "text-indigo-700",
  },
  {
    key: "backend" as keyof SkillsMap,
    label: "Backend",
    icon: Server,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    headerColor: "text-blue-700",
  },
  {
    key: "database" as keyof SkillsMap,
    label: "Database",
    icon: Database,
    color: "bg-cyan-100 text-cyan-700 border-cyan-200",
    headerColor: "text-cyan-700",
  },
  {
    key: "cloud" as keyof SkillsMap,
    label: "Cloud & DevOps",
    icon: Cloud,
    color: "bg-sky-100 text-sky-700 border-sky-200",
    headerColor: "text-sky-700",
  },
  {
    key: "tools" as keyof SkillsMap,
    label: "Tools",
    icon: Wrench,
    color: "bg-amber-100 text-amber-700 border-amber-200",
    headerColor: "text-amber-700",
  },
  {
    key: "other" as keyof SkillsMap,
    label: "Other Skills",
    icon: Layers,
    color: "bg-slate-100 text-slate-700 border-slate-200",
    headerColor: "text-slate-700",
  },
];

export default function SkillsList({ skills, allSkills }: Props) {
  const hasCategories = Object.values(skills).some((arr) => arr.length > 0);
  const totalSkills = allSkills.length;

  if (totalSkills === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-2">Detected Skills</h2>
        <p className="text-sm text-slate-500">No skills detected in the resume.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Detected Skills</h2>
            <p className="text-sm text-slate-500 mt-1">
              {totalSkills} skill{totalSkills !== 1 ? "s" : ""} identified from your resume
            </p>
          </div>
          <div className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-bold">
            {totalSkills} skills
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {hasCategories ? (
          CATEGORY_CONFIG.map((cat) => {
            const skillsInCat = skills[cat.key];
            if (!skillsInCat || skillsInCat.length === 0) return null;
            const Icon = cat.icon;

            return (
              <div key={cat.key}>
                <div className={`flex items-center gap-2 mb-3 ${cat.headerColor}`}>
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-semibold">{cat.label}</span>
                  <span className="text-xs opacity-70">({skillsInCat.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skillsInCat.map((skill) => (
                    <span
                      key={skill}
                      className={`skill-badge inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium border ${cat.color}`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          // Flat list if no categories
          <div>
            <div className="flex flex-wrap gap-2">
              {allSkills.map((skill) => (
                <span
                  key={skill}
                  className="skill-badge inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-indigo-100 text-indigo-700 border border-indigo-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
