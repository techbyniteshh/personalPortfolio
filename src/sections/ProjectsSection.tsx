import React, { useState, useEffect, useRef } from 'react';
import {
  FolderGit2,
  Github,
  BookOpen,
  ShoppingBag,
  ShieldCheck,
  Cpu,
  Layers,
  ArrowUpRight,
  Info,
  ExternalLink,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { ProjectModal } from '../components/ProjectModal.tsx';
import type { Project } from '../types/portfolio.ts';

export const ProjectsSection: React.FC = () => {
  const { data } = usePortfolio();
  const PROJECTS_DATA = data.projects;
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollable = container.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const current = -rect.top;
      const raw = Math.min(1, Math.max(0, current / scrollable));
      setScrollProgress(raw);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [reducedMotion]);

  const projects = PROJECTS_DATA;
  const projectCount = projects.length;

  // Active card calculation in the pinned stack
  const currentIndex = Math.min(projectCount - 1, Math.floor(scrollProgress * projectCount));
  const currentFraction = (scrollProgress * projectCount) % 1;

  const getProjectIcon = (iconName: string) => {
    switch (iconName) {
      case 'book-open':
        return <BookOpen className="w-5 h-5 text-[#FF8A24]" />;
      case 'shopping-bag':
        return <ShoppingBag className="w-5 h-5 text-[#FF8A24]" />;
      case 'shield-check':
        return <ShieldCheck className="w-5 h-5 text-[#FF8A24]" />;
      case 'cpu':
        return <Cpu className="w-5 h-5 text-[#FF8A24]" />;
      default:
        return <Layers className="w-5 h-5 text-[#FF8A24]" />;
    }
  };

  return (
    <section
      id="projects"
      ref={containerRef}
      className={`relative bg-[#07090D] text-[#F5F7FA] border-t border-white/[0.08] ${
        reducedMotion ? 'py-28' : 'h-[600vh]'
      }`}
    >
      {/* Pinned Viewport Container */}
      <div
        className={`${
          reducedMotion ? 'relative' : 'sticky top-0 h-screen'
        } flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full overflow-hidden`}
      >
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-2 tracking-widest uppercase">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>VERIFIED CASE STUDIES // PINNED STACK</span>
          </div>
          <h2 className="font-display text-display-2 text-white font-bold">
            Featured Systems Architecture
          </h2>
          <p className="font-body mt-2 text-sm sm:text-base text-[#A3ADBA] leading-relaxed">
            Real systems engineered across web infrastructure, microcontroller telemetry, and developer automation tools.
          </p>
        </div>

        {/* Desktop Pinned Stack / Mobile Vertical Stack */}
        <div className="relative flex-1 flex items-center justify-center my-auto min-h-[460px]">
          {reducedMotion ? (
            /* Reduced Motion / Fallback Layout: Clean Stack */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              {projects.map((project, idx) => (
                <div
                  key={project.id}
                  className="rounded-2xl p-6 bg-[#0D1118] border border-white/[0.08] flex flex-col justify-between shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#121923] border border-white/[0.08] flex items-center justify-center">
                          {getProjectIcon(project.iconName)}
                        </div>
                        <span className="font-mono text-xs text-slate-500">0{idx + 1}</span>
                      </div>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-slate-300">
                        {project.category}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-white mb-2">
                      {project.name}
                    </h3>
                    <p className="font-body text-xs sm:text-sm text-[#A3ADBA] mb-4">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {project.technologies.map((t) => (
                        <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-slate-300 border border-white/[0.06]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setActiveModalProject(project)}
                      className="text-xs font-mono text-[#FF8A24] flex items-center gap-1.5 hover:underline"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>INSPECT ARCHITECTURE</span>
                    </button>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        <span>LIVE</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Dynamic Pinned Card Stack */
            <div className="relative w-full max-w-3xl h-[420px] sm:h-[400px]">
              {projects.map((project, idx) => {
                const isPassed = idx < currentIndex;
                const isCurrent = idx === currentIndex;
                const isUpcoming = idx > currentIndex;

                // Layering physics
                let translateY = 0;
                let scale = 1;
                let opacity = 1;
                let zIndex = idx;

                if (isPassed) {
                  // Stacked behind, slightly elevated and scaled down
                  const diff = currentIndex - idx;
                  translateY = -diff * 14;
                  scale = Math.max(0.85, 1 - diff * 0.04);
                  opacity = Math.max(0.3, 1 - diff * 0.25);
                } else if (isCurrent) {
                  // Currently active card
                  translateY = 0;
                  scale = 1;
                  opacity = 1;
                  zIndex = 20;
                } else if (isUpcoming) {
                  // Sliding in from bottom
                  if (idx === currentIndex + 1) {
                    translateY = (1 - currentFraction) * 120;
                    scale = 0.96 + currentFraction * 0.04;
                    opacity = Math.min(1, currentFraction * 1.5);
                    zIndex = 30;
                  } else {
                    translateY = 160;
                    scale = 0.94;
                    opacity = 0;
                    zIndex = 10;
                  }
                }

                return (
                  <div
                    key={project.id}
                    style={{
                      transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
                      opacity,
                      zIndex,
                      transition: isCurrent ? 'transform 0.1s ease-out' : 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    className="absolute inset-0 rounded-2xl p-6 sm:p-8 bg-[#0D1118] border border-white/[0.1] shadow-2xl flex flex-col justify-between overflow-hidden"
                  >
                    {/* Background Subtle Accent Watermark */}
                    <div className="absolute right-4 bottom-4 font-mono text-7xl font-bold text-white/[0.02] select-none pointer-events-none">
                      0{idx + 1}
                    </div>

                    <div>
                      {/* Card Header Meta */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-[#121923] border border-white/[0.08] flex items-center justify-center shrink-0">
                            {getProjectIcon(project.iconName)}
                          </div>
                          <div>
                            <span className="font-mono text-xs text-[#FF8A24] font-semibold tracking-wider block">
                              SYSTEM // 0{idx + 1}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {project.category}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {project.status}
                          </span>
                        </div>
                      </div>

                      {/* Project Title & Tagline */}
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
                        {project.name}
                      </h3>
                      <p className="font-mono text-xs text-[#FF8A24] mb-3">
                        {project.tagline}
                      </p>
                      <p className="font-body text-xs sm:text-sm text-[#A3ADBA] leading-relaxed mb-6">
                        {project.description}
                      </p>

                      {/* Tech Stack Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {project.technologies.map((t) => (
                          <span
                            key={t}
                            className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#07090D] text-slate-300 border border-white/[0.08]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Card Actions & Real Metric */}
                    <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-slate-400">
                          METRIC: <strong className="text-white">{project.highlightMetric}</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveModalProject(project)}
                          className="btn-ghost-dark px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-1.5 hover:text-[#FF8A24] hover:border-[#FF8A24]/40"
                        >
                          <Info className="w-3.5 h-3.5 text-[#FF8A24]" />
                          <span>ARCHITECTURE</span>
                        </button>

                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:border-[#FF8A24]/40 transition-colors"
                            aria-label="GitHub Repository"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary-orange px-4 py-2 rounded-xl text-xs font-mono font-medium flex items-center gap-1"
                          >
                            <span>LIVE DEMO</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pinned Stack Progress Indicators */}
        {!reducedMotion && (
          <div className="flex items-center justify-between max-w-3xl mx-auto w-full pt-4 font-mono text-xs text-slate-400">
            <span className="text-[#FF8A24]">
              LAYER 0{currentIndex + 1} / 0{projectCount}
            </span>

            {/* Pips */}
            <div className="flex items-center gap-2">
              {projects.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === currentIndex
                      ? 'w-8 bg-[#FF8A24]'
                      : i < currentIndex
                      ? 'w-2 bg-white/40'
                      : 'w-2 bg-white/10'
                  }`}
                />
              ))}
            </div>

            <span className="text-slate-500">
              SCROLL TO ADVANCE LAYER
            </span>
          </div>
        )}

      </div>

      {/* Existing Project Modal preserved */}
      {activeModalProject && (
        <ProjectModal
          project={activeModalProject}
          isOpen={Boolean(activeModalProject)}
          onClose={() => setActiveModalProject(null)}
        />
      )}
    </section>
  );
};
