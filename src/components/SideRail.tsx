import React, { useEffect, useState } from 'react';

interface SideRailProps {
  activeSection: string;
}

const SECTIONS = [
  { id: 'hero', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Certifications' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const SideRail: React.FC<SideRailProps> = ({ activeSection }) => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollTotal > 0) {
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / scrollTotal)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Section Navigation Rail"
      className="hidden lg:flex fixed left-6 top-1/2 -translate-y-1/2 z-40 flex-col items-start select-none pointer-events-auto"
    >
      <div className="relative pl-6 py-2 flex flex-col gap-5">
        {/* Continuous Track Background Hairline */}
        <div className="absolute left-[7px] top-3 bottom-3 w-[1px] bg-white/[0.08]" />

        {/* Dynamic Accent Progress Line Fill */}
        <div
          className="absolute left-[7px] top-3 w-[1.5px] bg-[#FF8A24] shadow-[0_0_8px_#FF8A24] transition-all duration-150 ease-out"
          style={{ height: `calc(${scrollProgress * 100}% - 12px)` }}
        />

        {SECTIONS.map((sec, idx) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => scrollTo(sec.id)}
              className="group flex items-center gap-3 text-left focus:outline-none transition-all duration-200"
              aria-current={isActive ? 'true' : undefined}
            >
              {/* Pip Dot Indicator */}
              <div className="relative flex items-center justify-center -ml-6 w-3.5 h-3.5">
                <div
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-2 h-2 bg-[#FF8A24] shadow-[0_0_10px_#FF8A24]'
                      : 'bg-white/20 group-hover:bg-white/60'
                  }`}
                />
              </div>

              {/* Text Label */}
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-mono text-[9px] tracking-wider transition-colors duration-200 ${
                    isActive ? 'text-[#FF8A24]' : 'text-slate-500 group-hover:text-slate-400'
                  }`}
                >
                  {(idx + 1).toString().padStart(2, '0')}
                </span>
                <span
                  className={`font-mono text-[11px] tracking-widest uppercase transition-all duration-200 ${
                    isActive
                      ? 'text-[#F5F7FA] font-semibold translate-x-0.5'
                      : 'text-[#A3ADBA] hover:text-[#F5F7FA]'
                  }`}
                >
                  {sec.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
