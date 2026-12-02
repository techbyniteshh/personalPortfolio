import React, { useState, useRef, useEffect } from 'react';
import {
  Trophy,
  Award,
  ExternalLink,
  Eye,
  Building,
  ArrowUpRight,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { CertificateModal, type CertificateModalData } from '../components/CertificateModal.tsx';
import { TextReveal } from '../components/TextReveal.tsx';

interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  category: string;
  imageUrl: string;
  rotate?: number;
  description: string;
}

export const AchievementsSection: React.FC = () => {
  const { data } = usePortfolio();
  const ACHIEVEMENTS_DATA = data.achievements;
  const SKILL_CERTIFICATES = data.certificates;
  const [selectedCert, setSelectedCert] = useState<CertificateModalData | null>(null);
  const [hoveredItem, setHoveredItem] = useState<CredentialItem | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [lerpedPos, setLerpedPos] = useState({ x: 0, y: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);

  // Combine real credentials from portfolio.ts (Certificates + Hackathon Honors)
  const allCredentials: CredentialItem[] = [
    ...ACHIEVEMENTS_DATA.map((a) => ({
      id: a.id,
      title: a.title,
      issuer: a.issuer,
      year: a.year,
      category: a.badgeType,
      imageUrl: a.imageUrl || '',
      rotate: a.rotate,
      description: a.description,
    })),
    ...SKILL_CERTIFICATES.map((c) => ({
      id: c.id,
      title: c.title,
      issuer: c.issuer,
      year: c.year,
      category: c.category,
      imageUrl: c.imageUrl,
      description: c.description,
    })),
  ];

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  // Smooth floating preview lerp
  useEffect(() => {
    let animId: number;
    const lerpLoop = () => {
      setLerpedPos((prev) => ({
        x: prev.x + (mousePos.x - prev.x) * 0.14,
        y: prev.y + (mousePos.y - prev.y) * 0.14,
      }));
      animId = requestAnimationFrame(lerpLoop);
    };
    animId = requestAnimationFrame(lerpLoop);
    return () => cancelAnimationFrame(animId);
  }, [mousePos]);

  const handleOpenCertificate = (item: CredentialItem) => {
    if (!item.imageUrl) return;
    setSelectedCert({
      title: item.title,
      issuer: item.issuer,
      year: item.year,
      category: item.category,
      imageUrl: item.imageUrl,
      rotate: item.rotate || 0,
      description: item.description,
    });
  };

  return (
    <section
      id="achievements"
      onMouseMove={handleMouseMove}
      className="py-28 bg-[#07090D] text-[#F5F7FA] border-t border-white/[0.08] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div data-reveal className="mb-16">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-3 tracking-widest uppercase">
            <Trophy className="w-3.5 h-3.5" />
            <span>VERIFIED CREDENTIALS // HOVER ARCHIVE</span>
          </div>
          <TextReveal
            as="h2"
            variant="mask"
            text="Certifications & Honors"
            className="font-display text-display-2 text-white font-bold leading-tight"
          />
          <p className="font-body mt-2 text-sm sm:text-base text-[#A3ADBA] max-w-2xl leading-relaxed">
            National hackathon qualifications and verified technical certifications across AI, full-stack, and cybersecurity.
          </p>
        </div>

        {/* Section 5: Giant Full-Width Hover List */}
        <div ref={listRef} className="border-t border-white/[0.08] flex flex-col">
          {allCredentials.map((item, idx) => {
            const isHovered = hoveredItem?.id === item.id;
            const hasHoveredOther = hoveredItem !== null && !isHovered;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredItem(item)}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={() => handleOpenCertificate(item)}
                className={`group border-b border-white/[0.08] py-8 sm:py-10 transition-all duration-300 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  hasHoveredOther ? 'opacity-30' : 'opacity-100'
                }`}
              >
                {/* Left: Index & Giant Title */}
                <div className="flex items-baseline gap-4 sm:gap-8 max-w-3xl">
                  <span
                    className={`font-mono text-xs sm:text-sm tracking-wider transition-colors duration-200 ${
                      isHovered ? 'text-[#FF8A24]' : 'text-slate-500'
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  <h3
                    className={`text-xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold tracking-tight transition-all duration-200 ${
                      isHovered
                        ? 'text-[#FF8A24] translate-x-2'
                        : 'text-white group-hover:text-[#FF8A24]'
                    }`}
                  >
                    {item.title}
                  </h3>
                </div>

                {/* Right: Category, Issuer, and Year */}
                <div className="flex items-center gap-4 pl-8 md:pl-0 font-mono text-xs text-slate-400">
                  <span className="hidden sm:inline-block px-2.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-[11px] text-slate-300">
                    {item.category}
                  </span>
                  <span className="text-white/80">{item.issuer}</span>
                  <span className="text-[#FF8A24] font-semibold">{item.year}</span>
                  <ArrowUpRight
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isHovered ? 'text-[#FF8A24] translate-x-1 -translate-y-1' : 'text-slate-600'
                    }`}
                  />
                </div>

                {/* Mobile Inline Thumbnail Preview */}
                <div className="md:hidden mt-3 pl-8 flex items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-20 h-14 object-cover rounded border border-white/10"
                  />
                  <span className="font-mono text-[10px] text-slate-400">
                    Tap to inspect full certificate
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Desktop Floating Preview Thumbnail (Follows Cursor) */}
      {hoveredItem && (
        <div
          style={{
            left: `${lerpedPos.x + 24}px`,
            top: `${lerpedPos.y - 120}px`,
          }}
          className="hidden md:flex fixed z-50 pointer-events-none rounded-xl p-2 bg-[#0D1118]/95 border border-[#FF8A24]/40 shadow-2xl backdrop-blur-md flex-col w-64 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="w-full h-36 rounded-lg overflow-hidden bg-black/60 flex items-center justify-center p-1.5">
            <img
              src={hoveredItem.imageUrl}
              alt={hoveredItem.title}
              className={`max-h-full max-w-full object-contain ${
                hoveredItem.rotate === 90 ? 'rotate-90 scale-[1.2]' : ''
              }`}
            />
          </div>
          <div className="pt-2 px-1">
            <div className="font-mono text-[10px] text-[#FF8A24] uppercase tracking-wider">
              {hoveredItem.category} // {hoveredItem.year}
            </div>
            <div className="font-display font-bold text-xs text-white truncate mt-0.5">
              {hoveredItem.title}
            </div>
          </div>
        </div>
      )}

      {/* Existing Modal preserved */}
      <CertificateModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </section>
  );
};
