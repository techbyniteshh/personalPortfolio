import React from 'react';
import {
  ChevronRight,
  Mail,
  Github,
  Linkedin,
  Twitter,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { scrollToSection } from '../utils/scrollNavigation.ts';
import { TextReveal } from '../components/TextReveal.tsx';

export const HeroSection: React.FC = () => {
  const { data } = usePortfolio();
  const { profile } = data;
  const totalProjects = data.projects.length;
  const totalCredentials = data.certificates.length + data.achievements.length;

  return (
    <section
      id="hero"
      className="hero-section relative min-h-screen bg-[#07090D] text-[#F5F7FA] flex items-center pt-28 pb-20 overflow-hidden"
    >
      <div className="relative z-10 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
        {profile.isAvailable && (
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] font-mono text-[11px] text-[#A3ADBA] mb-7">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A24]" />
            <span>{profile.availabilityStatus}</span>
          </div>
        )}

        <TextReveal
          as="h1"
          variant="mask"
          text="Building Ideas Into Real-World Digital Experiences."
          highlight="Real-World"
          className="font-display text-display-1 text-white font-bold leading-[1.06] tracking-tight mb-6"
        />

        <p
          data-reveal
          data-reveal-delay="150"
          className="font-body text-base sm:text-xl text-[#A3ADBA] leading-relaxed mb-10 max-w-2xl"
        >
          {profile.subheadline}
        </p>

        {/* Action Buttons */}
        <div
          data-reveal
          data-reveal-delay="250"
          className="flex flex-wrap items-center gap-4 mb-12"
        >
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('projects');
            }}
            className="btn-primary-orange px-7 py-3.5 rounded-xl text-xs font-semibold flex items-center gap-2"
          >
            <span>View Projects</span>
            <ChevronRight className="w-4 h-4" />
          </a>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('contact');
            }}
            className="btn-ghost-dark px-7 py-3.5 rounded-xl text-xs font-semibold text-white flex items-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#FF8A24]" />
            <span>Contact Me</span>
          </a>
        </div>

        {/* Minimal Metrics & Socials */}
        <div
          data-reveal
          data-reveal-delay="300"
          className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/[0.08]"
        >
          <div className="flex items-center gap-6 font-mono text-xs text-[#A3ADBA]">
            <span>
              <strong className="text-white">{totalProjects}</strong> Projects
            </span>
            <span>
              <strong className="text-white">{totalCredentials}</strong> Credentials
            </span>
            <span className="hidden sm:inline">
              <strong className="text-white">{profile.location}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-lg text-slate-300 bg-white/[0.03] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
              aria-label="GitHub Profile"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-lg text-slate-300 bg-white/[0.03] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={profile.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-lg text-slate-300 bg-white/[0.03] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
              aria-label="X / Twitter"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="p-2.5 rounded-lg text-slate-300 bg-white/[0.03] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
              aria-label="Direct Email"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
