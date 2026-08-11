"use client";

import {
  User,
  Mail,
  Phone,
  MapPin,
  Link,
  GitBranch,
  Globe,
  Briefcase,
  GraduationCap,
  FolderKanban,
  Award,
  Clock,
} from "lucide-react";
import {
  CandidateInfo,
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
  CertificationEntry,
} from "@/types/resume";

interface Props {
  candidate: CandidateInfo;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
}

function InfoRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 last:border-0">
      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-slate-600" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-indigo-600 hover:underline truncate block"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm text-slate-800 font-medium break-words">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function ResumeInfo({
  candidate,
  education,
  experience,
  projects,
  certifications,
}: Props) {
  const hasContactInfo =
    candidate.email ||
    candidate.phone ||
    candidate.location ||
    candidate.linkedin ||
    candidate.github ||
    candidate.portfolio;

  return (
    <div className="space-y-6">
      {/* Personal Info */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {candidate.name || "Candidate Profile"}
              </h2>
              {candidate.title && (
                <p className="text-sm text-slate-500">{candidate.title}</p>
              )}
            </div>
          </div>
        </div>

        {hasContactInfo ? (
          <div className="px-6">
            <InfoRow icon={Mail} label="Email" value={candidate.email} href={`mailto:${candidate.email}`} />
            <InfoRow icon={Phone} label="Phone" value={candidate.phone} />
            <InfoRow icon={MapPin} label="Location" value={candidate.location} />
            <InfoRow icon={Clock} label="Experience" value={candidate.yearsOfExperience} />
            <InfoRow
              icon={Link}
              label="LinkedIn"
              value={candidate.linkedin}
              href={candidate.linkedin?.startsWith("http") ? candidate.linkedin : `https://${candidate.linkedin}`}
            />
            <InfoRow
              icon={GitBranch}
              label="GitHub"
              value={candidate.github}
              href={candidate.github?.startsWith("http") ? candidate.github : `https://${candidate.github}`}
            />
            <InfoRow
              icon={Globe}
              label="Portfolio"
              value={candidate.portfolio}
              href={candidate.portfolio?.startsWith("http") ? candidate.portfolio : `https://${candidate.portfolio}`}
            />
          </div>
        ) : (
          <div className="px-6 py-4">
            <p className="text-sm text-slate-400">No contact information detected</p>
          </div>
        )}

        {candidate.summary && (
          <div className="p-6 border-t border-slate-100">
            <p className="text-xs text-slate-500 font-medium mb-2">Professional Summary</p>
            <p className="text-sm text-slate-700 leading-relaxed">{candidate.summary}</p>
          </div>
        )}
      </div>

      {/* Work Experience */}
      {experience.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Work Experience</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {experience.map((exp, i) => (
              <div key={i} className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">{exp.title}</p>
                    <p className="text-sm text-indigo-600 font-medium mt-0.5">
                      {exp.company}
                    </p>
                    {exp.duration && (
                      <p className="text-xs text-slate-400 mt-1">{exp.duration}</p>
                    )}
                  </div>
                </div>
                {exp.description && (
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Education</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {education.map((edu, i) => (
              <div key={i} className="p-6">
                <p className="font-semibold text-slate-900">{edu.degree}</p>
                <p className="text-sm text-emerald-600 font-medium mt-0.5">
                  {edu.institution}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  {edu.year && (
                    <span className="text-xs text-slate-400">{edu.year}</span>
                  )}
                  {edu.gpa && (
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      GPA: {edu.gpa}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
              <FolderKanban className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Projects</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {projects.map((proj, i) => (
              <div key={i} className="p-6">
                <p className="font-semibold text-slate-900">{proj.name}</p>
                {proj.description && (
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {proj.description}
                  </p>
                )}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {proj.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-md text-xs font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-amber-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Certifications</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {certifications.map((cert, i) => (
              <div key={i} className="p-6">
                <p className="font-semibold text-slate-900">{cert.name}</p>
                {cert.issuer && (
                  <p className="text-sm text-amber-600 font-medium mt-0.5">
                    {cert.issuer}
                  </p>
                )}
                {cert.year && (
                  <p className="text-xs text-slate-400 mt-1">{cert.year}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
