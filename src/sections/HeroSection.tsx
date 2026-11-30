import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Cpu,
  Layers,
  Activity,
  Terminal,
} from 'lucide-react';
import {
  PORTFOLIO_CONFIG,
  PROJECTS_DATA,
  SKILL_CERTIFICATES,
  ACHIEVEMENTS_DATA,
} from '../config/portfolio.ts';
import { ThreeHeroScene } from '../components/ThreeHeroScene.tsx';
import { SignalDescentCanvas } from '../components/SignalDescentCanvas.tsx';

export const HeroSection: React.FC = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [lerpedProgress, setLerpedProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  // Scroll listener for pinned descent
  useEffect(() => {
    if (reducedMotion) {
      setScrollProgress(1);
      setLerpedProgress(1);
      return;
    }

    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const totalScrollable = container.offsetHeight - window.innerHeight;

      if (totalScrollable <= 0) {
        setScrollProgress(1);
        return;
      }

      const current = -rect.top;
      const raw = Math.min(1, Math.max(0, current / totalScrollable));
      setScrollProgress(raw);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [reducedMotion]);

  // Smooth lerp loop (~0.10 factor) to eliminate any scroll jitter
  useEffect(() => {
    if (reducedMotion) {
      setLerpedProgress(1);
      return;
    }

    let animId: number;
    const updateLerp = () => {
      setLerpedProgress((prev) => {
        const diff = scrollProgress - prev;
        if (Math.abs(diff) < 0.001) return scrollProgress;
        return prev + diff * 0.1;
      });
      animId = requestAnimationFrame(updateLerp);
    };

    animId = requestAnimationFrame(updateLerp);
    return () => cancelAnimationFrame(animId);
  }, [scrollProgress, reducedMotion]);

  const p = reducedMotion ? 1 : lerpedProgress;

  // Real data metrics from src/config
  const totalProjects = PROJECTS_DATA.length;
  const totalCredentials = SKILL_CERTIFICATES.length + ACHIEVEMENTS_DATA.length;

  // Copy beat calculations based on descent progress
  const beat1Opacity = p < 0.35 ? 1 - p * 2.8 : 0;
  const beat2Opacity = p >= 0.28 && p < 0.72 ? Math.sin(((p - 0.28) / 0.44) * Math.PI) : 0;
  const beat3Opacity = p >= 0.65 ? Math.min(1, (p - 0.65) * 2.8) : 0;

  // ThreeHeroScene scales smoothly as the descent converges into the socket
  const sceneScale = reducedMotion ? 1 : 0.82 + p * 0.18;
  const sceneOpacity = reducedMotion ? 1 : Math.max(0.2, p);

  return (
    <section
      id="hero"
      ref={containerRef}
      className={`hero-section relative bg-[#07090D] text-[#F5F7FA] ${
        reducedMotion ? 'min-h-screen py-24' : 'h-[360vh]'
      }`}
    >
      {/* Pinned Viewport Container */}
      <div
        className={`${
          reducedMotion ? 'relative' : 'sticky top-0 h-screen'
        } w-full flex flex-col justify-between overflow-hidden`}
      >
        {/* Background Visual Signal Canvas */}
        {!reducedMotion && <SignalDescentCanvas progress={p} />}

        {/* Top Technical HUD Bar */}
        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 flex items-center justify-between text-xs font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A24] animate-pulse" />
              SIGNAL DESCENT
            </span>
            <span className="hidden sm:inline-block text-white/20">/</span>
            <span className="hidden sm:inline-block text-slate-400">
              CORE LOCK: {Math.round(p * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="hidden md:inline-block text-slate-400">
              LOC: <strong className="text-white">{PORTFOLIO_CONFIG.profile.location}</strong>
            </span>
            <span className="text-slate-400">
              SYS: <strong className="text-[#FF8A24]">{totalProjects} PROJS</strong>
            </span>
            <span className="hidden sm:inline-block text-slate-400">
              CREDS: <strong className="text-white">{totalCredentials} VERIFIED</strong>
            </span>
          </div>
        </div>

        {/* Center Main Stage (Narrative Descent & ThreeHeroScene Core) */}
        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
          
          {/* Left Column: Staged Copy Beats Sweeping in During Descent */}
          <div className="lg:col-span-6 relative flex flex-col justify-center min-h-[340px]">
            
            {/* Beat 1: Wide Signal Network View (0.0 -> 0.35) */}
            {!reducedMotion && beat1Opacity > 0.01 && (
              <div
                style={{ opacity: beat1Opacity }}
                className="absolute inset-0 flex flex-col justify-center transition-opacity"
              >
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-4">
                  <Activity className="w-3.5 h-3.5" />
                  <span>PHASE 01 // TELEMETRY NETWORK ACQUISITION</span>
                </div>
                <h1
                  className="text-display-1 text-white font-bold leading-[1.08] mb-6"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Building Ideas Into{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8A24] to-[#FDBA74]">
                    Real-World
                  </span>{' '}
                  Digital Experiences.
                </h1>
                <p className="font-body text-base text-[#A3ADBA] leading-relaxed max-w-lg">
                  {PORTFOLIO_CONFIG.profile.role} · Exploring physical computing, IoT sensor circuits, and resilient full-stack systems.
                </p>
                <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A24]" />
                  <span>SCROLL DOWN TO CONVERGE SIGNAL</span>
                </div>
              </div>
            )}

            {/* Beat 2: Trace Narrowing & Protocol Telemetry (0.35 -> 0.70) */}
            {!reducedMotion && beat2Opacity > 0.01 && (
              <div
                style={{ opacity: beat2Opacity }}
                className="absolute inset-0 flex flex-col justify-center transition-opacity"
              >
                <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-4">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>PHASE 02 // EMBEDDED CONVERGENCE</span>
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-display font-bold text-white leading-tight mb-5"
                >
                  Where physical sensor circuits connect with resilient distributed software.
                </h2>
                <p className="font-body text-sm sm:text-base text-[#A3ADBA] leading-relaxed max-w-lg">
                  Prototyping with ESP32 microcontrollers, ultrasonic telemetry, and Python automation to solve authentic physical problems.
                </p>
                <div className="mt-6 font-mono text-xs text-[#FF8A24] flex items-center gap-2">
                  <span className="inline-block w-2 h-2 border border-[#FF8A24] animate-spin" />
                  <span>SIGNAL APPROACHING HARDWARE CORE...</span>
                </div>
              </div>
            )}

            {/* Beat 3: Hardware Core Landing & Action Center (0.65 -> 1.0 or Reduced Motion) */}
            <div
              style={{ opacity: reducedMotion ? 1 : beat3Opacity }}
              className={`flex flex-col justify-center transition-opacity duration-300 ${
                !reducedMotion && beat3Opacity <= 0.05 ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-4">
                <Terminal className="w-3.5 h-3.5" />
                <span>PHASE 03 // CORE ARRIVAL COMPLETE</span>
              </div>

              <h1
                className="text-display-1 text-white font-bold leading-[1.08] mb-6"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Building Ideas Into{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8A24] to-[#FDBA74]">
                  Real-World
                </span>{' '}
                Digital Experiences.
              </h1>

              <p className="font-body text-sm sm:text-base text-[#A3ADBA] leading-relaxed mb-8 max-w-lg">
                I'm Nitesh Chaurasiya — a student developer building across full-stack engineering, IoT hardware telemetry, and Python automation.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <a
                  href="#projects"
                  className="btn-primary-orange px-8 py-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-[#FF8A24]/20 hover:scale-[1.02] transition-transform"
                >
                  <span>View Projects</span>
                  <ChevronRight className="w-4 h-4" />
                </a>

                <a
                  href="#contact"
                  className="btn-ghost-dark px-7 py-3.5 rounded-xl text-xs font-semibold text-white flex items-center gap-2 hover:border-[#FF8A24]/40 hover:text-[#FF8A24] transition-all"
                >
                  <Mail className="w-4 h-4 text-[#FF8A24]" />
                  <span>Contact Me</span>
                </a>
              </div>

              {/* Social Channels */}
              <div className="flex items-center gap-2.5 pt-4 border-t border-white/[0.08]">
                <span className="text-[11px] font-mono text-slate-400 mr-1">SIGNALS:</span>
                <a
                  href={PORTFOLIO_CONFIG.profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-slate-300 bg-[#0D1118] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
                  aria-label="GitHub Profile"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href={PORTFOLIO_CONFIG.profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-slate-300 bg-[#0D1118] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={PORTFOLIO_CONFIG.profile.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-slate-300 bg-[#0D1118] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
                  aria-label="X / Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${PORTFOLIO_CONFIG.profile.email}`}
                  className="p-2 rounded-lg text-slate-300 bg-[#0D1118] border border-white/[0.08] hover:border-[#FF8A24]/50 hover:text-[#FF8A24] transition-colors"
                  aria-label="Direct Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

          </div>

          {/* Right Column: ThreeHeroScene Hardware Core */}
          <div
            className="lg:col-span-6 relative flex items-center justify-center min-h-[420px] lg:min-h-[560px]"
            style={{
              transform: `scale(${sceneScale})`,
              opacity: sceneOpacity,
              transition: reducedMotion ? 'none' : 'transform 0.15s ease-out',
            }}
          >
            {/* Ambient lighting ring behind 3D core */}
            <div className="absolute w-[340px] h-[340px] rounded-full bg-[#FF8A24]/[0.08] blur-[80px] pointer-events-none" />

            {/* Existing ThreeHeroScene (Fully interactive with exploded view & camera controls) */}
            <div className="w-full h-full relative z-10 pointer-events-auto">
              <ThreeHeroScene className="w-full h-[440px] sm:h-[520px] lg:h-[580px]" />
            </div>
          </div>

        </div>

        {/* Bottom Scroll Indicator & Telemetry Footer */}
        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-6 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-2 text-white/50">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A24]" />
            <span>CORE ARCHITECTURE // 8-PART HARDWARE ASSEMBLY</span>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <span className="text-[#FF8A24]">
              {p >= 0.95 ? 'ARRIVAL CONFIRMED' : 'DESCENT IN PROGRESS'}
            </span>
            <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FF8A24] transition-all duration-75"
                style={{ width: `${Math.round(p * 100)}%` }}
              />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
