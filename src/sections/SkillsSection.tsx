import React, { useState, useRef, useEffect } from 'react';
import {
  Wrench,
  Search,
  Globe,
  Terminal,
  Database,
  Sparkles,
  Cpu,
  Shield,
  Award,
  ExternalLink,
  Eye,
  Building,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { CertificateModal, type CertificateModalData } from '../components/CertificateModal.tsx';

interface TrailItem {
  id: number;
  x: number;
  y: number;
  label: string;
  icon: React.ReactNode;
}

const TRAIL_SKILLS = [
  { label: 'ESP32 & Arduino', icon: <Cpu className="w-3.5 h-3.5 text-[#FF8A24]" /> },
  { label: 'Python Automation', icon: <Terminal className="w-3.5 h-3.5 text-[#FF8A24]" /> },
  { label: 'React & TypeScript', icon: <Globe className="w-3.5 h-3.5 text-[#FF8A24]" /> },
  { label: 'Applied AI & LLMs', icon: <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" /> },
  { label: 'MQTT & Telemetry', icon: <Database className="w-3.5 h-3.5 text-[#FF8A24]" /> },
  { label: 'Network Security', icon: <Shield className="w-3.5 h-3.5 text-[#FF8A24]" /> },
];

export const SkillsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<'skills' | 'certificates'>('skills');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCert, setSelectedCert] = useState<CertificateModalData | null>(null);

  // Cursor Trail State (Confined to Skills Section only)
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const nextSkillIdxRef = useRef<number>(0);
  const nextIdRef = useRef<number>(0);

  const spawnTrailItem = (x: number, y: number) => {
    const last = lastPosRef.current;
    if (last) {
      const dist = Math.hypot(x - last.x, y - last.y);
      if (dist < 75) return; // Distance throttle (60-90px)
    }

    lastPosRef.current = { x, y };

    const skill = TRAIL_SKILLS[nextSkillIdxRef.current % TRAIL_SKILLS.length];
    nextSkillIdxRef.current += 1;

    const newItem: TrailItem = {
      id: nextIdRef.current++,
      x,
      y,
      label: skill.label,
      icon: skill.icon,
    };

    setTrail((prev) => {
      const nextList = [...prev.slice(-7), newItem]; // Cap concurrent (6-8)
      return nextList;
    });

    // Auto-remove after 1000ms
    setTimeout(() => {
      setTrail((prev) => prev.filter((item) => item.id !== newItem.id));
    }, 1000);
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spawnTrailItem(x, y);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (!sectionRef.current || e.touches.length === 0) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    spawnTrailItem(x, y);
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    'IoT & Embedded Systems': <Cpu className="w-4 h-4 text-[#FF8A24]" />,
    'Frontend Development': <Globe className="w-4 h-4 text-[#FF8A24]" />,
    'Backend & APIs': <Terminal className="w-4 h-4 text-[#FF8A24]" />,
    'AI & Data Science': <Sparkles className="w-4 h-4 text-[#FF8A24]" />,
    'Databases & Storage': <Database className="w-4 h-4 text-[#FF8A24]" />,
    'Dev Tools & Security': <Shield className="w-4 h-4 text-[#FF8A24]" />,
  };

  const { data } = usePortfolio();
  const SKILL_CATEGORIES = data.skillCategories;
  const SKILL_CERTIFICATES = data.certificates;
  const allCategories = ['All', ...SKILL_CATEGORIES.map((c) => c.name)];

  const filteredCategories = SKILL_CATEGORIES.filter((cat) => {
    if (selectedCategory !== 'All' && cat.name !== selectedCategory) {
      return false;
    }
    return true;
  })
    .map((cat) => {
      const matchingSkills = cat.skills.filter((skill) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          skill.name.toLowerCase().includes(q) ||
          skill.tags?.some((t) => t.toLowerCase().includes(q))
        );
      });
      return {
        ...cat,
        skills: matchingSkills,
      };
    })
    .filter((cat) => cat.skills.length > 0);

  const getLevelBadgeClass = (level: 'Core' | 'Proficient' | 'Exploring') => {
    switch (level) {
      case 'Core':
        return 'bg-[#FF8A24]/15 text-[#FF8A24] border-[#FF8A24]/30';
      case 'Proficient':
        return 'bg-white/10 text-white border-white/20';
      case 'Exploring':
        return 'bg-slate-800 text-slate-300 border-slate-700/60';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      onMouseMove={handlePointerMove}
      onTouchMove={handleTouchMove}
      className="py-28 bg-[#07090D] text-[#F5F7FA] border-t border-white/[0.08] relative overflow-hidden"
    >
      {/* Dynamic Cursor Trail Spawner (Confined Strictly to Skills Section) */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden" aria-hidden="true">
        {trail.map((item) => (
          <div
            key={item.id}
            style={{
              left: `${item.x}px`,
              top: `${item.y}px`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0D1118]/90 border border-[#FF8A24]/40 shadow-[0_0_12px_rgba(255,138,36,0.25)] backdrop-blur-md animate-out fade-out slide-out-to-top-3 duration-1000 fill-mode-forwards pointer-events-none"
          >
            {item.icon}
            <span className="font-mono text-[10px] text-white font-medium whitespace-nowrap">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header without chapter badge */}
        <div data-reveal className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-3 tracking-widest uppercase">
            <Wrench className="w-3.5 h-3.5" />
            <span>ARCHITECTURAL CAPABILITY MATRIX</span>
          </div>
          <h2 className="font-display text-display-2 text-white font-bold">
            Technical Stack & Engineering Tools
          </h2>
          <p className="font-body mt-4 text-base text-[#A3ADBA] leading-relaxed">
            Concrete technical competencies across IoT hardware, embedded protocols, Python automation, and modern full-stack web engineering.
          </p>
        </div>

        {/* View Switcher: Skills vs Certifications */}
        <div data-reveal data-reveal-delay="100" className="flex justify-center mb-10">
          <div className="p-1 rounded-xl bg-[#0D1118] border border-white/[0.08] inline-flex items-center gap-2 shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className={`px-5 py-2 rounded-lg font-mono text-xs font-medium transition-all flex items-center gap-2 ${
                activeTab === 'skills'
                  ? 'bg-[#FF8A24]/20 text-[#FF8A24] border border-[#FF8A24]/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              aria-pressed={activeTab === 'skills'}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>SKILL MATRIX ({SKILL_CATEGORIES.reduce((acc, c) => acc + c.skills.length, 0)})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('certificates')}
              className={`px-5 py-2 rounded-lg font-mono text-xs font-medium transition-all flex items-center gap-2 ${
                activeTab === 'certificates'
                  ? 'bg-[#FF8A24]/20 text-[#FF8A24] border border-[#FF8A24]/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              aria-pressed={activeTab === 'certificates'}
            >
              <Award className="w-3.5 h-3.5 text-[#FF8A24]" />
              <span>VERIFIED CREDENTIALS ({SKILL_CERTIFICATES.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: SKILLS MATRIX */}
        {activeTab === 'skills' && (
          <div>
            {/* Filter Controls & Search */}
            <div data-reveal data-reveal-delay="150" className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
              {/* Category Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0D1118] border border-white/[0.08] w-full md:w-auto">
                {allCategories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                        isSelected
                          ? 'bg-[#FF8A24]/20 text-[#FF8A24] font-semibold border border-[#FF8A24]/30'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      aria-pressed={isSelected}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter (ESP32, Python)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg text-xs font-mono bg-[#040609] border border-white/[0.09] text-white placeholder-slate-500 focus:outline-none focus:border-[#FF8A24]/50"
                  aria-label="Filter skills by keyword"
                />
              </div>
            </div>

            {/* Skill Groups Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filteredCategories.map((category) => (
                <div
                  key={category.name}
                  className="rounded-2xl p-6 bg-[#0D1118] border border-white/[0.08] flex flex-col justify-between hover:border-[#FF8A24]/30 transition-all shadow-md"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-[#121923] border border-white/[0.08] flex items-center justify-center shrink-0">
                        {categoryIcons[category.name] || <Wrench className="w-4 h-4 text-[#FF8A24]" />}
                      </div>
                      <h3 className="font-display font-bold text-base text-white">
                        {category.name}
                      </h3>
                    </div>
                    <p className="font-body text-xs text-[#A3ADBA] mb-5">
                      {category.description}
                    </p>

                    {/* Skills Badges */}
                    <div className="space-y-2.5">
                      {category.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="rounded-lg p-2.5 bg-black/40 border border-white/[0.06] flex items-center justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-xs sm:text-sm text-slate-200">
                                {skill.name}
                              </span>
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded border ${getLevelBadgeClass(
                                  skill.level
                                )}`}
                              >
                                {skill.level}
                              </span>
                            </div>
                            {skill.tags && (
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {skill.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-[10px] font-mono text-slate-400 bg-white/[0.04] px-1.5 py-0.5 rounded"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Fast-jump banner to certificates */}
            <div className="rounded-xl p-5 bg-[#0D1118] border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#121923] border border-white/[0.08] flex items-center justify-center text-[#FF8A24] shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-white">
                    Looking for verified credentials?
                  </h4>
                  <p className="font-body text-xs text-[#A3ADBA]">
                    Explore 5 verified certifications in Generative AI, Python Automation, Ethical Hacking, and Career Development.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('certificates')}
                className="px-4 py-2 rounded-lg text-xs font-mono font-medium text-[#FF8A24] hover:text-[#FFA04D] bg-[#FF8A24]/10 border border-[#FF8A24]/30 shrink-0 transition-colors"
              >
                VIEW 5 CREDENTIALS &rarr;
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: SKILL CERTIFICATIONS GALLERY */}
        {activeTab === 'certificates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SKILL_CERTIFICATES.map((cert) => (
              <div
                key={cert.id}
                className="rounded-2xl p-6 bg-[#0D1118] border border-white/[0.08] flex flex-col justify-between hover:border-[#FF8A24]/40 transition-all shadow-md group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <span className="font-mono text-[10px] text-[#FF8A24] bg-[#FF8A24]/10 border border-[#FF8A24]/20 px-2 py-0.5 rounded font-medium">
                      {cert.category}
                    </span>
                    <span className="font-mono text-[11px] text-[#A3ADBA]">{cert.year}</span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-white mb-1.5 group-hover:text-[#FF8A24] transition-colors">
                    {cert.title}
                  </h3>

                  <div className="flex items-center gap-1.5 font-mono text-xs text-slate-400 mb-4">
                    <Building className="w-3.5 h-3.5 text-[#FF8A24]" />
                    <span>{cert.issuer}</span>
                  </div>

                  <p className="font-body text-xs text-[#A3ADBA] leading-relaxed mb-4">
                    {cert.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {cert.skills.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-mono text-slate-300 bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedCert({
                        title: cert.title,
                        issuer: cert.issuer,
                        year: cert.year,
                        category: cert.category,
                        imageUrl: cert.imageUrl,
                        description: cert.description,
                      })
                    }
                    className="btn-ghost-dark px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 hover:text-[#FF8A24] hover:border-[#FF8A24]/40"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#FF8A24]" />
                    <span>VIEW DOCUMENT</span>
                  </button>

                  <a
                    href="#contact"
                    className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <span>VERIFY</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Reusable Certificate Modal */}
      <CertificateModal
        isOpen={Boolean(selectedCert)}
        data={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </section>
  );
};
