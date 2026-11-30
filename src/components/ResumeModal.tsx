import React from 'react';
import {
  FileText,
  X,
  Download,
  GraduationCap,
  Code2,
  CheckCircle2,
} from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio.ts';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="bg-[#0D1118] border border-white/[0.1] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl text-[#F5F7FA]">
        {/* Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#07090D]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#121923] border border-white/[0.08] flex items-center justify-center text-[#FF8A24]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 id="resume-title" className="font-display font-bold text-lg text-white">
                Resume & Academic Profile
              </h3>
              <p className="font-mono text-xs text-[#A3ADBA]">
                {PORTFOLIO_CONFIG.profile.name} &bull; {PORTFOLIO_CONFIG.profile.role}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="btn-primary-orange px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 shadow"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-white hover:border-red-500/50 transition-colors"
              aria-label="Close resume preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-[#A3ADBA]">
          {/* Summary */}
          <div className="p-4 rounded-xl bg-[#07090D] border border-white/[0.06]">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF8A24] mb-2">
              Career Objective & Statement
            </h4>
            <p className="font-body text-xs sm:text-sm text-slate-300 leading-relaxed">
              {PORTFOLIO_CONFIG.profile.subheadline} {PORTFOLIO_CONFIG.profile.statement}
            </p>
          </div>

          {/* Education */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF8A24] mb-3 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              <span>Education</span>
            </h4>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#07090D] border border-white/[0.06]">
                <div className="flex justify-between items-baseline flex-wrap">
                  <h5 className="font-display font-bold text-white">
                    Bachelor of Vocation (B.VOC) in Internet of Things
                  </h5>
                  <span className="text-xs font-mono text-[#FF8A24]">2025 — Present</span>
                </div>
                <p className="font-body text-xs text-[#A3ADBA] mt-1">
                  Focus: Microcontrollers (ESP32/Arduino), Sensor Telemetry, MQTT Protocols, IoT Systems & Cloud Dashboards.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#07090D] border border-white/[0.06]">
                <div className="flex justify-between items-baseline flex-wrap">
                  <h5 className="font-display font-bold text-white">
                    Higher Secondary Education (10+2) — CBSE
                  </h5>
                  <span className="text-xs font-mono text-[#A3ADBA]">2021 — 2025</span>
                </div>
                <p className="font-body text-xs text-[#A3ADBA] mt-1">
                  Central Board of Secondary Education. Focus: Physics, Mathematics, Analytical Reasoning & Computer Science.
                </p>
              </div>
            </div>
          </div>

          {/* Key Competencies */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF8A24] mb-3 flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              <span>Technical Strengths</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#07090D] border border-white/[0.06]">
                <span className="font-mono text-[11px] text-[#FF8A24] block mb-1">LANGUAGES:</span>
                <span className="text-slate-200">Python, TypeScript, JavaScript, C++, SQL</span>
              </div>
              <div className="p-3 rounded-xl bg-[#07090D] border border-white/[0.06]">
                <span className="font-mono text-[11px] text-[#FF8A24] block mb-1">WEB & BACKEND:</span>
                <span className="text-slate-200">React, Next.js, Node.js, Express, FastAPI, Tailwind CSS</span>
              </div>
              <div className="p-3 rounded-xl bg-[#07090D] border border-white/[0.06]">
                <span className="font-mono text-[11px] text-[#FF8A24] block mb-1">DATABASES & CLOUD:</span>
                <span className="text-slate-200">PostgreSQL, MongoDB, SQLite, Redis, REST APIs</span>
              </div>
              <div className="p-3 rounded-xl bg-[#07090D] border border-white/[0.06]">
                <span className="font-mono text-[11px] text-[#FF8A24] block mb-1">HARDWARE & AI:</span>
                <span className="text-slate-200">ESP32, MicroPython, MQTT Telemetry, Gemini API</span>
              </div>
            </div>
          </div>

          {/* Verification Note */}
          <div className="p-3 border border-white/[0.08] rounded-xl flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Curated Student Developer Portfolio Resume</span>
            </span>
            <a
              href={`mailto:${PORTFOLIO_CONFIG.profile.email}`}
              className="text-[#FF8A24] font-mono hover:underline"
            >
              Request Official Transcript &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
