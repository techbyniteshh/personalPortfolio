import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { scrollToSection } from '../utils/scrollNavigation.ts';

interface NavbarProps {
  activeSection: string;
}

const PRIMARY_LINKS = [
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
];

const MORE_LINKS = [
  { name: 'Education', href: '#education' },
  { name: 'Certs', href: '#achievements' },
  { name: 'Notes', href: '#articles' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const moreContainerRef = useRef<HTMLDivElement | null>(null);
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close More dropdown on outside click or Escape
  useEffect(() => {
    if (!moreOpen) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (
        moreContainerRef.current &&
        !moreContainerRef.current.contains(e.target as Node)
      ) {
        setMoreOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  const isMoreActive = MORE_LINKS.some(
    (link) => activeSection === link.href.replace('#', '')
  );

  const allLinks = [...PRIMARY_LINKS, ...MORE_LINKS];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#07090D]/90 backdrop-blur-md py-3 border-b border-white/[0.08]'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Mark: Exclusive Logo Image */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            className="flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A24] rounded-full transition-transform hover:scale-105"
            aria-label="TechByNiteshh Homepage"
          >
            <img
              src="/channels4_profile.jpg"
              alt="TechByNiteshh Logo"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border border-white/[0.15] group-hover:border-[#FF8A24]/60 transition-all"
            />
          </a>

          {/* Desktop Navigation Links + More Dropdown */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[#0D1118]/85 border border-white/[0.08] backdrop-blur-md text-xs font-medium text-slate-300"
          >
            {PRIMARY_LINKS.map((link) => {
              const isActive = activeSection === link.href.replace('#', '');
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMoreOpen(false);
                    scrollToSection(link.href);
                  }}
                  className={`px-4 py-1.5 rounded-full text-[11px] tracking-wide transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#FF8A24]/15 text-[#FF8A24] font-semibold border border-[#FF8A24]/30'
                      : 'hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            {/* More Dropdown */}
            <div ref={moreContainerRef} className="relative">
              <button
                ref={moreButtonRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] tracking-wide transition-colors duration-200 inline-flex items-center gap-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A24] ${
                  isMoreActive || moreOpen
                    ? 'bg-[#FF8A24]/15 text-[#FF8A24] font-semibold border border-[#FF8A24]/30'
                    : 'hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  aria-label="More sections"
                  className="absolute right-0 mt-2 w-44 rounded-xl bg-[#0D1118] border border-white/[0.09] py-1.5 z-50"
                >
                  {MORE_LINKS.map((link) => {
                    const isActive = activeSection === link.href.replace('#', '');
                    return (
                      <a
                        key={link.name}
                        role="menuitem"
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          setMoreOpen(false);
                          scrollToSection(link.href);
                        }}
                        className={`block px-3.5 py-2 text-xs transition-colors focus:outline-none focus-visible:bg-white/[0.06] ${
                          isActive
                            ? 'text-[#FF8A24] bg-[#FF8A24]/10 font-semibold'
                            : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                        }`}
                      >
                        {link.name}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-300 bg-[#0D1118] border border-white/[0.1] hover:text-white focus:outline-none"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer (flat list, no nested dropdown) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#07090D]/95 border-b border-white/[0.09] backdrop-blur-xl px-4 pt-4 pb-6 space-y-2">
          {allLinks.map((link) => {
            const isActive = activeSection === link.href.replace('#', '');
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  scrollToSection(link.href);
                }}
                className={`block px-3.5 py-2.5 rounded-xl text-xs tracking-wider ${
                  isActive
                    ? 'text-[#FF8A24] bg-[#FF8A24]/10 font-semibold border border-[#FF8A24]/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.name}
              </a>
            );
          })}
          <div className="pt-3 border-t border-white/[0.08]">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                scrollToSection('#contact');
              }}
              className="btn-primary-orange block w-full text-center py-2.5 rounded-xl text-sm font-semibold"
            >
              Contact Me
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
