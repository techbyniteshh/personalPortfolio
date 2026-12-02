import React, { useState, useEffect, useRef } from 'react';
import {
  FolderGit2,
  Github,
  BookOpen,
  ShoppingBag,
  ShieldCheck,
  Cpu,
  Layers,
  Info,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { ProjectModal } from '../components/ProjectModal.tsx';
import { TextReveal } from '../components/TextReveal.tsx';
import type { Project } from '../types/portfolio.ts';

export const ProjectsSection: React.FC = () => {
  const { data } = usePortfolio();
  const projects = data.projects;
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);
  const [parallaxOffsets, setParallaxOffsets] = useState<Record<string, number>>({});
  const mediaRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  // Ensure filtered cards reveal cleanly when category changes
  useEffect(() => {
    const els = document.querySelectorAll('#projects [data-reveal]');
    els.forEach((el) => el.classList.add('revealed'));
  }, [activeCategory]);

  // Gentle scroll-linked parallax on each card's thumbnail/header block only
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    let rafId: number | null = null;

    const updateParallax = () => {
      rafId = null;
      const vh = window.innerHeight || 800;
      const next: Record<string, number> = {};

      for (const project of filteredProjects) {
        const el = mediaRefs.current[project.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Normalize card position relative to viewport center (-1..1) and clamp to +/- 6px
        const centerProgress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        next[project.id] = Math.max(-6, Math.min(6, centerProgress * -8));
      }
      setParallaxOffsets(next);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateParallax();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [filteredProjects]);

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
      className="py-24 sm:py-28 bg-[#07090D] text-[#F5F7FA] border-t border-white/[0.08] relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Minimal Dropdown Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-3 tracking-widest uppercase">
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>PROJECTS</span>
            </div>
            <TextReveal
              as="h2"
              variant="mask"
              text="Featured Systems Architecture"
              className="font-display text-display-2 text-white font-bold"
            />
            <p
              data-reveal
              data-reveal-delay="100"
              className="font-body mt-3 text-base text-[#A3ADBA] leading-relaxed"
            >
              Real systems engineered across web infrastructure, microcontroller telemetry, and developer automation tools.
            </p>
          </div>

          <div className="relative self-start md:self-auto">
            <select
              aria-label="Filter projects by category"
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="appearance-none bg-[#0D1118] border border-white/[0.09] hover:border-[#FF8A24]/40 focus:border-[#FF8A24] focus:outline-none rounded-xl pl-4 pr-10 py-2.5 text-xs font-mono text-white cursor-pointer transition-colors"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-[#0D1118] text-white">
                  {cat === 'All' ? `All Categories (${projects.length})` : cat}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#A3ADBA] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Minimalist Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project, idx) => {
            const offset = parallaxOffsets[project.id] || 0;
            const staggerDelay = String(((idx % 2) + 1) * 100);

            return (
              <div
                key={project.id}
                className="rounded-2xl p-6 sm:p-8 bg-[#0B0E14] border border-white/[0.08] hover:border-[#FF8A24]/35 transition-colors flex flex-col justify-between group"
              >
                <div>
                  {/* Card Thumbnail / Header Media with Gentle Parallax */}
                  <div className="overflow-hidden rounded-xl mb-5 bg-[#07090D] border border-white/[0.06] p-4">
                    <div
                      ref={(el) => {
                        mediaRefs.current[project.id] = el;
                      }}
                      style={{ transform: `translate3d(0, ${offset.toFixed(2)}px, 0)` }}
                      className="flex items-center justify-between gap-3 will-change-transform"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                          {getProjectIcon(project.iconName)}
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-slate-500 block">
                            0{idx + 1} // {project.category}
                          </span>
                          <span className="font-mono text-[11px] text-[#FF8A24]">
                            {project.status}
                          </span>
                        </div>
                      </div>

                      {project.highlightMetric && (
                        <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300">
                          {project.highlightMetric}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3
                    data-reveal
                    data-reveal-delay={staggerDelay}
                    className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-[#FF8A24] transition-colors mb-1.5"
                  >
                    {project.name}
                  </h3>
                  <p className="font-mono text-xs text-slate-400 mb-4">{project.tagline}</p>

                  <p
                    data-reveal
                    data-reveal-delay={staggerDelay}
                    className="font-body text-sm text-[#A3ADBA] leading-relaxed mb-6"
                  >
                    {project.description}
                  </p>

                  <div
                    data-reveal
                    data-reveal-delay={staggerDelay}
                    className="flex flex-wrap gap-1.5 mb-6"
                  >
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.07] font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveModalProject(project)}
                    className="text-xs font-mono font-semibold text-[#FF8A24] hover:text-[#FFA04D] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>INSPECT ARCHITECTURE</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:border-white/20 transition-colors"
                        aria-label={`${project.name} GitHub`}
                      >
                        <Github className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-slate-200 hover:text-[#FF8A24] hover:border-[#FF8A24]/35 flex items-center gap-1 transition-colors"
                      >
                        <span>LIVE</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeModalProject && (
        <ProjectModal
          project={activeModalProject}
          onClose={() => setActiveModalProject(null)}
        />
      )}
    </section>
  );
};
