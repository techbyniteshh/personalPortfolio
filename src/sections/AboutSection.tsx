import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb, Terminal, Cpu, Sparkles, BookOpen } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio.ts';

export const AboutSection: React.FC = () => {
  const statementRef = useRef<HTMLDivElement | null>(null);
  const [typedText, setTypedText] = useState('');
  const [hasStartedTyping, setHasStartedTyping] = useState(false);

  // Exact positioning statement from src/config/portfolio.ts
  const fullStatement =
    'Pursuing B.VOC in Internet of Things. Passionate about building scalable web applications, embedded hardware systems, and experimenting with AI to solve practical community problems.';

  useEffect(() => {
    const el = statementRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasStartedTyping) {
          setHasStartedTyping(true);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasStartedTyping]);

  useEffect(() => {
    if (!hasStartedTyping) return;

    let charIdx = 0;
    const interval = setInterval(() => {
      charIdx++;
      setTypedText(fullStatement.slice(0, charIdx));
      if (charIdx >= fullStatement.length) {
        clearInterval(interval);
      }
    }, 24);

    return () => clearInterval(interval);
  }, [hasStartedTyping, fullStatement]);

  const journeyPillars = [
    {
      icon: <Terminal className="w-4 h-4 text-[#FF8A24]" />,
      title: 'Full-Stack Engineering',
      desc: 'Crafting responsive user interfaces with React, Next.js, and TypeScript, backed by robust REST APIs using Node.js and Python FastAPI.',
    },
    {
      icon: <Cpu className="w-4 h-4 text-[#FF8A24]" />,
      title: 'IoT & Physical Computing',
      desc: 'Bridging software with hardware using ESP32 microcontrollers, ultrasonic telemetry, and MQTT messaging to solve real physical challenges.',
    },
    {
      icon: <Sparkles className="w-4 h-4 text-[#FF8A24]" />,
      title: 'Python & Applied AI',
      desc: 'Automating developer workflows, engineering regex security filters, and leveraging modern LLM APIs to build assistive developer tools.',
    },
    {
      icon: <BookOpen className="w-4 h-4 text-[#FF8A24]" />,
      title: 'Open Learning & Community',
      desc: 'Documenting project architecture, participating in university hackathons, and building accessible study platforms like PYQVerse for fellow students.',
    },
  ];

  return (
    <section id="about" className="relative bg-[#07090D] text-[#F5F7FA] border-t border-white/[0.08] overflow-hidden">
      
      {/* SECTION 2 TRANSITION: Full-Bleed Dark Beat with Typed Character Statement */}
      <div
        ref={statementRef}
        className="w-full bg-[#05070A] border-b border-white/[0.08] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative"
      >
        <div className="max-w-4xl w-full mx-auto text-left sm:text-center">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs text-[#FF8A24] tracking-widest uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A24] animate-ping" />
            <span>CORE POSITIONING // ARCHITECT STATEMENT</span>
          </div>

          <div className="font-mono text-base sm:text-xl md:text-2xl text-white font-medium leading-relaxed tracking-tight min-h-[72px] sm:min-h-[64px]">
            <span>{typedText}</span>
            <span className="inline-block w-2.5 h-5 ml-1 bg-[#FF8A24] animate-pulse align-middle" />
          </div>
        </div>
      </div>

      {/* Main Narrative & Philosophy Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-28 relative z-10">
        
        {/* Section Heading */}
        <div data-reveal className="max-w-3xl mb-16">
          <h2 className="font-display text-display-2 text-white font-bold leading-tight">
            Curious by Nature, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8A24] via-[#FDBA74] to-[#49C8FF]">
              Builder by Practice.
            </span>
          </h2>
        </div>

        {/* Story Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Main Narrative Card (7 cols) */}
          <div
            data-reveal
            data-reveal-delay="100"
            className="lg:col-span-7 rounded-2xl p-7 sm:p-10 bg-[#0D1118] border border-white/[0.08] flex flex-col justify-between shadow-xl relative overflow-hidden"
          >
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-6">
                The Student Developer Journey
              </h3>
              <div className="space-y-4 font-body text-sm sm:text-base text-[#A3ADBA] leading-relaxed">
                <p>
                  I'm currently pursuing a Bachelor of Vocation (B.VOC) in Internet of Things (IoT) in India, driven by curiosity for how digital logic connects with the physical world. My journey started with Python automation scripting, which quickly expanded into full-stack web applications and microcontroller hardware prototyping.
                </p>
                <p>
                  Rather than passively consuming tutorials, I learn by identifying friction in everyday student and community life and designing software to alleviate it. Whether it is solving paper clutter during university midterms with <strong className="text-white">PYQVerse</strong>, empowering local women artisans via <strong className="text-white">SakhiBiz</strong>, or experimenting with railway sensor telemetry on the <strong className="text-white">ESP32</strong>, each project is a milestone of continuous experimentation.
                </p>
                <p>
                  I believe in writing clean, readable code, respecting user privacy, and ensuring technology remains accessible, lightweight, and human-centered.
                </p>
              </div>
            </div>

            {/* Philosophy Quote */}
            <div className="mt-8 p-4 rounded-xl bg-[#07090D] border-l-2 border-[#FF8A24] border-t border-r border-b border-white/[0.06] flex items-start gap-3.5">
              <Lightbulb className="w-5 h-5 text-[#FF8A24] shrink-0 mt-0.5" />
              <p className="font-body text-xs sm:text-sm text-[#F5F7FA] italic leading-relaxed">
                "The best way to understand an algorithm or an embedded circuit is to build it, watch where it breaks under stress, and refine it until it just works."
              </p>
            </div>
          </div>

          {/* Core Pillars (5 cols) */}
          <div data-reveal data-reveal-delay="200" className="lg:col-span-5 grid grid-cols-1 gap-4">
            {journeyPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl p-5 bg-[#0D1118] border border-white/[0.08] hover:border-[#FF8A24]/40 hover:translate-x-1 transition-all shadow-md group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-[#121923] border border-white/[0.08] flex items-center justify-center shrink-0 group-hover:border-[#FF8A24]/50 transition-colors">
                    {pillar.icon}
                  </div>
                  <h4 className="font-display font-bold text-sm sm:text-base text-white">
                    {pillar.title}
                  </h4>
                </div>
                <p className="font-body text-xs sm:text-sm text-[#A3ADBA] leading-relaxed pl-11">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};
