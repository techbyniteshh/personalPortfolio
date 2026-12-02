import React, { useState, useEffect, useRef } from 'react';
import { scrollToSection } from '../../utils/scrollNavigation.ts';

export interface PreloaderProps {
  children: React.ReactNode;
  oncePerSession?: boolean;
  totalDurationMs?: number;
}

const SESSION_KEY = 'techbyniteshh_signal_loader_seen';
const TOTAL_DURATION_MS = 9000;

const clamp = (val: number, min = 0, max = 1) => Math.max(min, Math.min(max, val));
const norm = (t: number, start: number, end: number) => clamp((t - start) / (end - start), 0, 1);

const easeOutExpo = (x: number) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeInOutQuart = (x: number) =>
  x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;

interface Particle {
  x: number;
  y: number;
  z: number;
  radius: number;
  vx: number;
  vy: number;
  phase: number;
  phaseSpeed: number;
  hueType: 'warm' | 'ice' | 'pure';
}

function VolumetricAtmosphericCanvas({
  elapsedMs,
  pointerOffset,
}: {
  elapsedMs: number;
  pointerOffset: { x: number; y: number };
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const count = 48;
    const list: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const depth = 0.15 + Math.random() * 0.85;
      list.push({
        x: Math.random(),
        y: Math.random(),
        z: depth,
        radius: (0.55 + depth * 1.65) * (Math.random() * 0.4 + 0.8),
        vx: (Math.random() - 0.5) * 0.00008 * (0.4 + depth),
        vy: (-0.00009 - Math.random() * 0.00014) * (0.35 + depth),
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.0012 + Math.random() * 0.0018,
        hueType: i % 5 === 0 ? 'warm' : i % 3 === 0 ? 'ice' : 'pure',
      });
    }
    particlesRef.current = list;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const act1Fade = easeOutCubic(norm(elapsedMs, 0, 1200));
    const act3Sweep = easeInOutCubic(norm(elapsedMs, 2900, 4250));
    const act3Active = elapsedMs >= 2850 && elapsedMs <= 4450;
    const act5Hold = Math.sin(norm(elapsedMs, 5800, 7000) * Math.PI);

    const cx = width * 0.5 + pointerOffset.x * 26;
    const cy = height * 0.5 + pointerOffset.y * 18;

    // 1. Volumetric Atmospheric Cones & Radial Illumination
    const primaryRadius = Math.max(width, height) * 0.62;
    const grad1 = ctx.createRadialGradient(
      cx,
      cy - height * 0.08,
      10,
      cx,
      cy,
      primaryRadius
    );
    const baseAlpha = (0.11 + act5Hold * 0.05) * act1Fade;
    grad1.addColorStop(0, `rgba(186, 214, 255, ${baseAlpha.toFixed(3)})`);
    grad1.addColorStop(
      0.42,
      `rgba(68, 92, 138, ${(baseAlpha * 0.38).toFixed(3)})`
    );
    grad1.addColorStop(1, 'rgba(3, 3, 5, 0)');

    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, width, height);

    // Editorial warm champagne secondary glow during "Tech By" & Brand Hold
    const act4Warmth = easeOutCubic(norm(elapsedMs, 4100, 5800));
    if (act4Warmth > 0.01) {
      const warmX = width * 0.38 + pointerOffset.x * 18;
      const warmGrad = ctx.createRadialGradient(
        warmX,
        cy,
        5,
        warmX,
        cy,
        Math.max(width, height) * 0.38
      );
      const wAlpha = (0.065 + act5Hold * 0.03) * act4Warmth;
      warmGrad.addColorStop(0, `rgba(244, 228, 204, ${wAlpha.toFixed(3)})`);
      warmGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = warmGrad;
      ctx.fillRect(0, 0, width, height);
    }

    // Dynamic Anamorphic Light Source passing behind "Niteshh" in Act III
    if (act3Active) {
      const sweepX = width * (0.28 + act3Sweep * 0.44);
      const sweepIntensity = Math.sin(act3Sweep * Math.PI);
      const sweepGrad = ctx.createRadialGradient(
        sweepX,
        cy,
        2,
        sweepX,
        cy,
        width * 0.26
      );
      sweepGrad.addColorStop(
        0,
        `rgba(255, 255, 255, ${(0.16 * sweepIntensity).toFixed(3)})`
      );
      sweepGrad.addColorStop(
        0.45,
        `rgba(165, 205, 255, ${(0.07 * sweepIntensity).toFixed(3)})`
      );
      sweepGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Depth-Sorted Cinematic Dust & Bokeh Particles
    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const pxNorm = (p.x + p.vx * elapsedMs + 10) % 1;
      const pyNorm = (p.y + p.vy * elapsedMs + 10) % 1;

      const parallaxX = pointerOffset.x * p.z * 28;
      const parallaxY = pointerOffset.y * p.z * 18;

      const drawX = pxNorm * width + parallaxX;
      const drawY = pyNorm * height + parallaxY;

      const twinkle =
        0.45 + 0.55 * Math.sin(p.phase + elapsedMs * p.phaseSpeed);
      const alpha = act1Fade * twinkle * (0.18 + p.z * 0.45);

      ctx.beginPath();
      ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);

      if (p.hueType === 'warm') {
        ctx.fillStyle = `rgba(251, 232, 206, ${alpha.toFixed(3)})`;
      } else if (p.hueType === 'ice') {
        ctx.fillStyle = `rgba(191, 219, 254, ${alpha.toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      }
      ctx.fill();
    }

    ctx.restore();
  }, [elapsedMs, pointerOffset]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}

export function TechByNiteshhPreloader({
  children,
  oncePerSession = true,
  totalDurationMs = TOTAL_DURATION_MS,
}: PreloaderProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isComplete, setIsComplete] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (oncePerSession && sessionStorage.getItem(SESSION_KEY) === 'true') {
      return true;
    }
    return false;
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  // Pointer listener for gentle parallax
  useEffect(() => {
    if (isComplete) return;
    const handlePointerMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointerOffset({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, [isComplete]);

  // Escape key to skip
  useEffect(() => {
    if (isComplete) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsComplete(true);
        if (oncePerSession) sessionStorage.setItem(SESSION_KEY, 'true');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isComplete, oncePerSession]);

  // Main animation timeline driver
  useEffect(() => {
    if (typeof window === 'undefined' || isComplete) return;

    if (oncePerSession && sessionStorage.getItem(SESSION_KEY) === 'true') {
      setIsComplete(true);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);
    const duration = prefersReduced ? 2200 : totalDurationMs;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;

      if (elapsed < duration) {
        setElapsedMs(elapsed);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setElapsedMs(duration);
        setIsComplete(true);
        document.body.style.overflow = prevOverflow;
        if (oncePerSession) sessionStorage.setItem(SESSION_KEY, 'true');
      }
    };

    let started = false;
    const startLoop = () => {
      if (started) return;
      started = true;
      rafRef.current = requestAnimationFrame(tick);
    };

    const fallback = window.setTimeout(startLoop, 600);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        window.clearTimeout(fallback);
        startLoop();
      });
    } else {
      startLoop();
    }

    return () => {
      window.clearTimeout(fallback);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      document.body.style.overflow = prevOverflow;
    };
  }, [isComplete, oncePerSession, totalDurationMs]);

  // Ensure URL hash (e.g. /#about) scrolls to the exact section once preloader unmounts
  useEffect(() => {
    if (!isComplete || typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash) return;
    const timer = window.setTimeout(() => {
      scrollToSection(hash, 'auto');
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isComplete]);

  if (isComplete) {
    return <>{children}</>;
  }

  const effectiveElapsed = reducedMotion
    ? (elapsedMs / 2200) * TOTAL_DURATION_MS
    : elapsedMs;

  const act3Progress = easeInOutCubic(norm(effectiveElapsed, 2900, 4250));
  const act3Active = effectiveElapsed >= 2850 && effectiveElapsed <= 4450;
  const act4Progress = easeOutExpo(norm(effectiveElapsed, 4200, 5800));
  const act5Progress = norm(effectiveElapsed, 5800, 7000);
  const act5Pulse = Math.sin(act5Progress * Math.PI);
  const act6Progress = easeInOutQuart(norm(effectiveElapsed, 7000, 9000));
  const isLifting = effectiveElapsed >= 7000;

  const curtainTranslateY = isLifting ? -103 * act6Progress : 0;
  const curtainRotateX = isLifting ? 2.2 * Math.sin(act6Progress * Math.PI) : 0;
  const curtainScale = isLifting ? 1 - 0.025 * act6Progress : 1;

  const horizonProgress = easeOutExpo(norm(effectiveElapsed, 2200, 5600));
  const horizonSweepIntensity = act3Active ? Math.sin(act3Progress * Math.PI) : 0;

  const underlyingScale = 0.95 + 0.05 * act6Progress;
  const underlyingOpacity = 0.35 + 0.65 * act6Progress;

  const niteshhChars = ['N', 'i', 't', 'e', 's', 'h', 'h'];

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        aria-label="Tech By Niteshh Cinematic Brand Introduction"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          pointerEvents: isLifting && act6Progress > 0.35 ? 'none' : 'auto',
          backgroundColor: '#030305',
          transform: `translate3d(0, ${curtainTranslateY}%, 0) perspective(1400px) rotateX(${curtainRotateX}deg) scale(${curtainScale})`,
          transformOrigin: '50% 0%',
          willChange: effectiveElapsed >= 6500 ? 'transform' : 'auto',
          backfaceVisibility: 'hidden',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
        }}
      >
        <style>{`
          .tbn-glyph-mask {
            display: inline-block;
            overflow: hidden;
            background: transparent !important;
            background-image: none !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0.18em 0.04em 0.22em 0.04em;
            margin: -0.18em -0.02em -0.22em -0.02em;
            vertical-align: baseline;
          }
          .tbn-glyph-char {
            display: inline-block;
            background: transparent !important;
            background-image: none !important;
            -webkit-background-clip: border-box !important;
            background-clip: border-box !important;
            -webkit-text-fill-color: currentColor !important;
            border: none !important;
            box-shadow: none !important;
            font-family: 'Nova Square', sans-serif !important;
            font-weight: 400;
            font-synthesis: none;
            text-rendering: geometricPrecision;
          }
          .tbn-editorial-serif {
            display: inline-block;
            background: transparent !important;
            background-image: none !important;
            -webkit-text-fill-color: currentColor !important;
            font-family: 'Cormorant Garamond', Georgia, serif !important;
            font-weight: 500;
            text-rendering: optimizeLegibility;
          }
        `}</style>

        {/* Volumetric Radial Cones and Particles */}
        <VolumetricAtmosphericCanvas
          elapsedMs={effectiveElapsed}
          pointerOffset={pointerOffset}
        />

        {/* Cinematic Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 3,
            boxShadow: 'inset 0 0 170px 45px rgba(0, 0, 0, 0.92)',
            pointerEvents: 'none',
          }}
        />

        {/* Typography & Specular Lockup */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 24px',
            transform: `translate3d(${pointerOffset.x * -10}px, ${
              pointerOffset.y * -8 - (isLifting ? act6Progress * 36 : 0)
            }px, 0) scale(${
              1 + act5Pulse * 0.014 - (isLifting ? act6Progress * 0.03 : 0)
            })`,
            opacity: isLifting ? clamp(1 - act6Progress * 1.15, 0, 1) : 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              flexWrap: 'nowrap',
              whiteSpace: 'nowrap',
              position: 'relative',
              background: 'transparent',
            }}
          >
            {/* Act IV: "Tech By" in Cormorant Garamond */}
            <div
              aria-hidden={act4Progress <= 0.01}
              style={{
                display: 'inline-flex',
                alignItems: 'baseline',
                overflow: 'hidden',
                background: 'transparent',
                maxWidth: `${act4Progress * 7.2}em`,
                opacity: clamp((act4Progress - 0.06) / 0.84, 0, 1),
                marginRight: `${act4Progress * 0.44}em`,
                padding: '0.12em 0.04em',
                transform: `translate3d(${(1 - act4Progress) * -18}px, ${
                  (1 - act4Progress) * 8
                }px, 0) scale(${0.96 + act4Progress * 0.04})`,
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontWeight: 500,
                fontStyle: 'normal',
                fontSize: 'clamp(1.65rem, 3.85vw, 3.35rem)',
                letterSpacing: `${0.22 - act4Progress * 0.08}em`,
                lineHeight: 1.1,
              }}
            >
              <span
                className="tbn-editorial-serif"
                style={{
                  color: act5Progress > 0 ? '#E4E4E7' : '#D4D4D8',
                  textShadow:
                    act4Progress > 0.2
                      ? `0 2px 18px rgba(255, 255, 255, ${
                          0.14 + act5Pulse * 0.14
                        }), 0 0 ${26 + act5Pulse * 14}px rgba(244, 238, 226, ${
                          0.12 + act5Pulse * 0.12
                        })`
                      : 'none',
                }}
              >
                Tech By
              </span>
            </div>

            {/* Act II: "Niteshh" in Nova Square */}
            <div
              aria-label="Niteshh"
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'baseline',
                background: 'transparent',
                fontFamily: '"Nova Square", sans-serif',
                fontWeight: 400,
                fontSize: 'clamp(2.2rem, 5.4vw, 4.75rem)',
                letterSpacing: '0.06em',
                lineHeight: 1.08,
              }}
            >
              {niteshhChars.map((char, index) => {
                const charStart = 1200 + index * 115;
                const charDuration = 820;
                const cProg = easeOutExpo(
                  norm(effectiveElapsed, charStart, charStart + charDuration)
                );

                const charCenterNorm = (index + 0.5) / niteshhChars.length;
                const sweepDist = Math.abs(act3Progress - charCenterNorm);
                const sweepHighlight =
                  act3Active && sweepDist < 0.32
                    ? Math.pow(1 - sweepDist / 0.32, 1.5)
                    : 0;

                const translateY = (1 - cProg) * 65;
                const scale =
                  1.06 -
                  0.06 * cProg +
                  sweepHighlight * 0.03 +
                  act5Pulse * 0.008;
                const blurPx =
                  reducedMotion
                    ? 0
                    : Math.max(0, (1 - cProg) * 8);

                const glyphColor =
                  sweepHighlight > 0.15 || act5Pulse > 0.5
                    ? '#FFFFFF'
                    : '#F8FAFC';

                const baseGlowAlpha = (0.22 + act5Pulse * 0.16) * cProg;
                const ambientBlueAlpha = (0.15 + act5Pulse * 0.12) * cProg;
                const specularSweepGlow =
                  sweepHighlight > 0.02
                    ? `, 0 0 ${16 + sweepHighlight * 26}px rgba(255, 255, 255, ${(
                        sweepHighlight * 0.85
                      ).toFixed(2)}), ${(act3Progress - 0.5) * -10}px 0 18px rgba(186, 214, 255, ${(
                        sweepHighlight * 0.55
                      ).toFixed(2)})`
                    : '';

                return (
                  <span
                    key={index}
                    className="tbn-glyph-mask"
                  >
                    <span
                      className="tbn-glyph-char"
                      style={{
                        opacity: clamp(cProg * 1.25, 0, 1),
                        transform: `translate3d(0, ${translateY.toFixed(
                          2
                        )}%, 0) scale(${scale.toFixed(4)})`,
                        transformOrigin: '50% 85%',
                        filter:
                          blurPx > 0.15
                            ? `blur(${blurPx.toFixed(2)}px)`
                            : 'none',
                        color: glyphColor,
                        textShadow:
                          cProg > 0.08
                            ? `0 2px 18px rgba(255, 255, 255, ${baseGlowAlpha.toFixed(
                                2
                              )}), 0 0 34px rgba(186, 214, 255, ${ambientBlueAlpha.toFixed(
                                2
                              )})${specularSweepGlow}`
                            : 'none',
                      }}
                    >
                      {char}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Anamorphic Horizon Flare */}
          <div
            aria-hidden="true"
            style={{
              position: 'relative',
              marginTop: '26px',
              width: 'clamp(220px, 44vw, 520px)',
              height: '2px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity:
                horizonProgress *
                (isLifting ? clamp(1 - act6Progress * 1.4, 0, 1) : 1),
            }}
          >
            <div
              style={{
                width: `${(45 + horizonProgress * 55).toFixed(1)}%`,
                height: '1px',
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(212,212,216,0.32) 25%, rgba(255,255,255,0.78) 50%, rgba(186,214,255,0.32) 75%, rgba(255,255,255,0) 100%)',
                boxShadow: `0 0 ${14 + act5Pulse * 12}px rgba(186, 214, 255, ${
                  0.35 + act5Pulse * 0.25 + horizonSweepIntensity * 0.35
                })`,
              }}
            />
          </div>
        </div>

        {/* Bottom Edge Specular Curtain Seam during Exit */}
        {isLifting && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '2px',
              background:
                'linear-gradient(90deg, transparent 5%, rgba(186, 214, 255, 0.55) 35%, rgba(255, 255, 255, 0.95) 50%, rgba(186, 214, 255, 0.55) 65%, transparent 95%)',
              boxShadow: '0 4px 28px 4px rgba(186, 214, 255, 0.45)',
            }}
          />
        )}
      </div>

      {/* Underlying Children Reveal */}
      <div
        style={{
          transform: `scale3d(${underlyingScale.toFixed(4)}, ${underlyingScale.toFixed(4)}, 1)`,
          opacity: underlyingOpacity,
          transformOrigin: '50% 0%',
        }}
      >
        {children}
      </div>
    </>
  );
}

export default TechByNiteshhPreloader;
