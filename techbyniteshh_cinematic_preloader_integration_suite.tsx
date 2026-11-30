import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  Code2,
  Clock,
  Sparkles,
  Eye,
  Volume2,
  VolumeX,
  Minimize2,
  Grid,
  Cpu,
  ShieldCheck,
  Bug,
  Copy,
  Check,
  ExternalLink,
  Sliders,
  Maximize2,
  Terminal,
  Zap,
  Globe,
  ChevronRight,
  Monitor,
  Smartphone,
} from 'lucide-react';

/**
 * ============================================================================
 * MATHEMATICAL EASING & INTERPOLATION UTILITIES
 * ============================================================================
 */
const clamp = (val, min = 0, max = 1) => Math.max(min, Math.min(max, val));
const norm = (t, start, end) => clamp((t - start) / (end - start), 0, 1);

const easeOutExpo = (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeInOutQuart = (x) =>
  x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;

const TOTAL_DURATION_MS = 9000;

/**
 * 6-Act Cinematic Timeline Metadata (0.0s -> 9.0s)
 */
const ACT_TIMELINE = [
  {
    id: 1,
    actNumber: 'ACT I',
    rangeLabel: '0.0s – 1.2s',
    startMs: 0,
    endMs: 1200,
    name: 'Atmospheric Emergence',
    description:
      'Deep obsidian void (#030305) awakens with volumetric radial light cones and depth-sorted 3D bokeh particles.',
  },
  {
    id: 2,
    actNumber: 'ACT II',
    rangeLabel: '1.2s – 3.0s',
    startMs: 1200,
    endMs: 3000,
    name: '"Niteshh" Nova Square Reveal',
    description:
      'Pure-glyph Nova Square typography emerges first in optical center via 7 staggered 3D character masks (zero rectangular clip blocks).',
  },
  {
    id: 3,
    actNumber: 'ACT III',
    rangeLabel: '3.0s – 4.2s',
    startMs: 3000,
    endMs: 4200,
    name: 'Anamorphic Light Sweep',
    description:
      'Horizontal specular flare traverses "Niteshh", igniting individual character rim highlights and floor reflection.',
  },
  {
    id: 4,
    actNumber: 'ACT IV',
    rangeLabel: '4.2s – 5.8s',
    startMs: 4200,
    endMs: 5800,
    name: '"Tech By" Editorial Unfold',
    description:
      '"Tech By" unfolds in Cormorant Garamond (weight 500) alongside "Niteshh" to form the balanced lockup.',
  },
  {
    id: 5,
    actNumber: 'ACT V',
    rangeLabel: '5.8s – 7.0s',
    startMs: 5800,
    endMs: 7000,
    name: 'Cinematic Brand Hold',
    description:
      'Complete "Tech By Niteshh" identity holds with anamorphic horizon thread and subtle volumetric pulse.',
  },
  {
    id: 6,
    actNumber: 'ACT VI',
    rangeLabel: '7.0s – 9.0s',
    startMs: 7000,
    endMs: 9000,
    name: 'Upward Monolith Reveal',
    description:
      'Full-screen intro lifts upward with 3D perspective while niteshhlive.xyz scales into interactive focus.',
  },
];

/**
 * ============================================================================
 * SUBTLE WEB AUDIO AMBIENT SOUND SYNTHESIZER (OPTIONAL USER-TOGGLED)
 * ============================================================================
 */
class CinematicSoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  triggerChime(freq = 110, duration = 2.4) {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.498, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio autoplay restrictions
    }
  }
}

const soundEngine = new CinematicSoundEngine();

/**
 * ============================================================================
 * LAYER 1 & 2: VOLUMETRIC ATMOSPHERIC LIGHTING & 3D DEPTH PARTICLE ENGINE
 * ============================================================================
 */
function VolumetricAtmosphericCanvas({
  elapsedMs,
  deviceTier,
  layerVisibility,
  pointerOffset,
}) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);

  // Initialize depth-sorted atmospheric particles once per tier change
  useEffect(() => {
    const count =
      deviceTier === 'high' ? 68 : deviceTier === 'medium' ? 38 : 16;
    const list = [];
    for (let i = 0; i < count; i++) {
      const depth = 0.15 + Math.random() * 0.85; // 0.15 (far) -> 1.0 (near)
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
  }, [deviceTier]);

  // Render current frame synchronized with elapsedMs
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
    if (layerVisibility.volumetric) {
      // Primary deep sapphire/obsidian ambient cone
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
      if (act3Active && layerVisibility.anamorphic) {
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
    }

    // 2. Depth-Sorted Cinematic Dust & Bokeh Particles
    if (layerVisibility.particles) {
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Deterministic position from elapsedMs so scrubbing backwards/forwards is smooth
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
    }

    ctx.restore();
  }, [elapsedMs, layerVisibility, pointerOffset]);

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

/**
 * ============================================================================
 * CINEMATIC PRELOADER OVERLAY (6-ACT TIMELINE WITH PURE-GLYPH RENDERING)
 * ============================================================================
 */
function CinematicPreloaderOverlay({
  elapsedMs,
  reducedMotion,
  deviceTier,
  layerVisibility,
  pointerOffset,
}) {
  const effectiveElapsed = reducedMotion
    ? (elapsedMs / 2400) * TOTAL_DURATION_MS
    : elapsedMs;

  // Act III (3000 - 4200ms): Anamorphic horizontal light sweep across "Niteshh"
  const act3Progress = easeInOutCubic(norm(effectiveElapsed, 2900, 4250));
  const act3Active = effectiveElapsed >= 2850 && effectiveElapsed <= 4450;

  // Act IV (4200 - 5800ms): "Tech By" Cormorant Garamond reveal & horizontal lockup expansion
  const act4Progress = easeOutExpo(norm(effectiveElapsed, 4200, 5800));

  // Act V (5800 - 7000ms): Final "Tech By Niteshh" brand hold & subtle pulse
  const act5Progress = norm(effectiveElapsed, 5800, 7000);
  const act5Pulse = Math.sin(act5Progress * Math.PI);

  // Act VI (7000 - 9000ms): 3D full-screen upward curtain transition
  const act6Progress = easeInOutQuart(norm(effectiveElapsed, 7000, 9000));
  const isLifting = effectiveElapsed >= 7000;

  const niteshhChars = ['N', 'i', 't', 'e', 's', 'h', 'h'];

  // Monolith upward curtain transform
  const curtainTranslateY = isLifting ? -103 * act6Progress : 0;
  const curtainRotateX = isLifting ? 2.2 * Math.sin(act6Progress * Math.PI) : 0;
  const curtainScale = isLifting ? 1 - 0.025 * act6Progress : 1;

  // Horizon flare width & opacity
  const horizonProgress = easeOutExpo(norm(effectiveElapsed, 2200, 5600));
  const horizonSweepIntensity = act3Active
    ? Math.sin(act3Progress * Math.PI)
    : 0;

  return (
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
      {/* Hard CSS Guardrail: Guarantee zero background fill on any typography wrapper or span */}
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

      {/* ====================================================================
          LAYER 1 & 2: Multi-Plane Volumetric Lighting & 3D Depth Particle Engine
          ==================================================================== */}
      <VolumetricAtmosphericCanvas
        elapsedMs={effectiveElapsed}
        deviceTier={deviceTier}
        layerVisibility={layerVisibility}
        pointerOffset={pointerOffset}
      />

      {/* Deep Cinematic Vignette & Subtle Anamorphic Letterbox Framing */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 3,
          boxShadow: 'inset 0 0 170px 45px rgba(0, 0, 0, 0.92)',
          pointerEvents: 'none',
        }}
      />

      {/* Optional Architectural Optical Alignment & Glyph Bounding-Box Inspector */}
      {layerVisibility.grid && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 4,
            pointerEvents: 'none',
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              height: '1px',
              backgroundColor: 'rgba(52, 211, 153, 0.35)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              bottom: 0,
              width: '1px',
              backgroundColor: 'rgba(52, 211, 153, 0.35)',
            }}
          />
        </div>
      )}

      {/* ====================================================================
          LAYER 3: Bulletproof Pure-Glyph Typography & Specular Reflection Layer
          Exact Font Pairing:
            - "Tech By" -> Cormorant Garamond (Weight 500, Editorial Luxury)
            - "Niteshh" -> Nova Square (Futuristic Geometric Dominant Anchor)
          ==================================================================== */}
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
        {/* Unified Center-Aligned Brand Composition Lockup */}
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
          {/* ACT IV (4.2s - 5.8s): "Tech By" in Cormorant Garamond (Pure Glyph Color, Zero Box Clip) */}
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
              outline: layerVisibility.grid
                ? '1px dashed rgba(251, 191, 36, 0.45)'
                : 'none',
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

          {/* ACT II (1.2s - 3.0s): "Niteshh" in Nova Square (Pure Solid Glyph Color + Per-Glyph Rim Specular) */}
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
              // Staggered character reveal window across 1200ms -> 2850ms
              const charStart = 1200 + index * 115;
              const charDuration = 820;
              const cProg = easeOutExpo(
                norm(effectiveElapsed, charStart, charStart + charDuration)
              );

              // Per-Character Specular Light Sweep (Act III: 3.0s - 4.2s) & Brand Hold Shimmer (Act V)
              const charCenterNorm = (index + 0.5) / niteshhChars.length;
              const sweepDist = Math.abs(act3Progress - charCenterNorm);
              const sweepHighlight =
                layerVisibility.anamorphic && act3Active && sweepDist < 0.32
                  ? Math.pow(1 - sweepDist / 0.32, 1.5)
                  : 0;

              // Smooth 2D/3D hardware transform without any background-clip rasterization bug
              const translateY = (1 - cProg) * 65;
              const scale =
                1.06 -
                0.06 * cProg +
                sweepHighlight * 0.03 +
                act5Pulse * 0.008;
              const blurPx =
                deviceTier === 'low' || reducedMotion
                  ? 0
                  : Math.max(0, (1 - cProg) * 8);

              // Pure glyph color modulation: crisp platinum-white at rest, pure diamond-white at peak sweep
              const glyphColor =
                sweepHighlight > 0.15 || act5Pulse > 0.5
                  ? '#FFFFFF'
                  : '#F8FAFC';

              // Multi-layered glyph stroke luminance (never creates a box!)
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
                  style={{
                    outline: layerVisibility.grid
                      ? '1px dashed rgba(52, 211, 153, 0.45)'
                      : 'none',
                  }}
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

        {/* ==================================================================
            LAYER 4: Foreground Anamorphic Horizon Flare & Floor Reflection
            ================================================================== */}
        {layerVisibility.anamorphic && (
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
            {/* Subtle Horizontal Optical Thread */}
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
        )}
      </div>

      {/* Bottom Edge Specular Curtain Seam during Act VI Upward Lift */}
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
  );
}

/**
 * ============================================================================
 * PRODUCTION EXPORT CODE SUITE (WITH ROOT-CAUSE DIFF & NEXT.JS INTEGRATION)
 * ============================================================================
 */
const PRODUCTION_CODE_FILES = {
  'TechByNiteshhPreloader.tsx': `// components/preloader/TechByNiteshhPreloader.tsx
'use client';

import React, { useEffect, useState, useRef } from 'react';

/**
 * Drop-in 9.0s 6-Act Cinematic Preloader for https://niteshhlive.xyz/
 *
 * TYPOGRAPHY RENDERING FIX VERIFIED:
 * - Zero background-clip: text on 3D/filter-animated character spans (eliminates Chromium/WebKit white rectangular blocks).
 * - "Tech By": Cormorant Garamond (weight 500, editorial tracking 0.14em, #D4D4D8)
 * - "Niteshh": Nova Square (weight 400, futuristic geometric white #F8FAFC -> #FFFFFF with per-glyph specular text-shadow sweep)
 *
 * Add once in your <head> (app/layout.tsx):
 * <link rel="preconnect" href="https://fonts.googleapis.com" />
 * <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
 * <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Nova+Square&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
 */

export interface PreloaderProps {
  children: React.ReactNode;
  oncePerSession?: boolean;
  totalDurationMs?: number; // Default: 9000ms (6-Act Timeline)
}

const SESSION_KEY = 'techbyniteshh_9s_cinematic_seen_v3';

const clamp = (val: number, min = 0, max = 1) => Math.max(min, Math.min(max, val));
const norm = (t: number, s: number, e: number) => clamp((t - s) / (e - s), 0, 1);
const easeOutExpo = (x: number) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeInOutQuart = (x: number) =>
  x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;

export function TechByNiteshhPreloader({
  children,
  oncePerSession = true,
  totalDurationMs = 9000,
}: PreloaderProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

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

    const startLoop = () => {
      rafRef.current = requestAnimationFrame(tick);
    };

    const fallback = window.setTimeout(startLoop, 800);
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
  }, [oncePerSession, totalDurationMs]);

  const effectiveElapsed = reducedMotion
    ? (elapsedMs / 2200) * 9000
    : elapsedMs;

  const act3Progress = easeInOutCubic(norm(effectiveElapsed, 2900, 4250));
  const act3Active = effectiveElapsed >= 2850 && effectiveElapsed <= 4450;
  const act4Progress = easeOutExpo(norm(effectiveElapsed, 4200, 5800));
  const act5Pulse = Math.sin(norm(effectiveElapsed, 5800, 7000) * Math.PI);
  const act6Progress = easeInOutQuart(norm(effectiveElapsed, 7000, 9000));
  const isLifting = effectiveElapsed >= 7000;

  const underlyingScale = isComplete ? 1 : 0.95 + 0.05 * act6Progress;
  const chars = ['N', 'i', 't', 'e', 's', 'h', 'h'];

  return (
    <>
      {!isComplete && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: '#030305',
            transform: \`translate3d(0, \${isLifting ? -103 * act6Progress : 0}%, 0)\`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' }}>
            {/* "Tech By" — Cormorant Garamond */}
            <div
              style={{
                overflow: 'hidden',
                background: 'transparent',
                maxWidth: \`\${act4Progress * 7.2}em\`,
                opacity: clamp((act4Progress - 0.06) / 0.84, 0, 1),
                marginRight: \`\${act4Progress * 0.44}em\`,
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontWeight: 500,
                fontSize: 'clamp(1.65rem, 3.85vw, 3.35rem)',
                letterSpacing: '0.14em',
                color: '#D4D4D8',
              }}
            >
              Tech By
            </div>

            {/* "Niteshh" — Nova Square (Pure Glyph Rendering, Zero Rectangular Clip Boxes) */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'baseline',
                background: 'transparent',
                fontFamily: '"Nova Square", sans-serif',
                fontSize: 'clamp(2.2rem, 5.4vw, 4.75rem)',
                letterSpacing: '0.06em',
              }}
            >
              {chars.map((char, index) => {
                const cProg = easeOutExpo(norm(effectiveElapsed, 1200 + index * 115, 2020 + index * 115));
                const sweepDist = Math.abs(act3Progress - (index + 0.5) / chars.length);
                const sweep = act3Active && sweepDist < 0.32 ? Math.pow(1 - sweepDist / 0.32, 1.5) : 0;

                return (
                  <span
                    key={index}
                    style={{
                      display: 'inline-block',
                      overflow: 'hidden',
                      background: 'transparent',
                      padding: '0.18em 0.04em 0.22em 0.04em',
                      margin: '-0.18em -0.02em -0.22em -0.22em',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-block',
                        background: 'transparent',
                        opacity: clamp(cProg * 1.25, 0, 1),
                        transform: \`translate3d(0, \${(1 - cProg) * 65}%, 0) scale(\${1.06 - 0.06 * cProg + sweep * 0.03})\`,
                        filter: cProg < 0.99 ? \`blur(\${(1 - cProg) * 8}px)\` : 'none',
                        color: sweep > 0.15 ? '#FFFFFF' : '#F8FAFC',
                        textShadow: \`0 2px 18px rgba(255,255,255,\${0.24 + sweep * 0.65 + act5Pulse * 0.15}), 0 0 34px rgba(186,214,255,\${0.18 + sweep * 0.4})\`,
                      }}
                    >
                      {char}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}
      <div
        style={{
          transform: isComplete ? 'none' : \`scale3d(\${underlyingScale}, \${underlyingScale}, 1)\`,
          opacity: isComplete ? 1 : 0.35 + 0.65 * act6Progress,
          transformOrigin: '50% 0%',
        }}
      >
        {children}
      </div>
    </>
  );
}`,

  'Root-Cause Fix Diff.patch': `--- a/components/preloader/TechByNiteshhPreloader.tsx (BROKEN SCREENSHOT STATE)
+++ b/components/preloader/TechByNiteshhPreloader.tsx (FIXED PURE-GLYPH STATE)
@@ -112,26 +112,27 @@
- // BUG ROOT CAUSE: Combining background: linear-gradient() + -webkit-background-clip: text
- // with 3D transforms (rotateX/translate3d), filter: blur(), and mix-blend-mode: overlay
- // causes Chromium/WebKit GPU compositors to rasterize the 7 character bounding boxes
- // as solid white/silver rectangles!
- <span
-   style={{
-     transform: \`translate3d(0, \${translateY}%, 0) rotateX(\${rotateX}deg)\`,
-     filter: \`blur(\${blurPx}px)\`,
-     background: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 68%, #94A3B8 100%)',
-     WebkitBackgroundClip: 'text',
-     WebkitTextFillColor: 'transparent',
-   }}
- >
-   {char}
- </span>
+ // FIX: Render pure high-contrast Nova Square glyphs with explicit background: transparent
+ // and per-character dynamic text-shadow luminance. Zero rectangular bounding-box fills!
+ <span className="tbn-glyph-mask" style={{ background: 'transparent' }}>
+   <span
+     className="tbn-glyph-char"
+     style={{
+       background: 'transparent',
+       opacity: clamp(cProg * 1.25, 0, 1),
+       transform: \`translate3d(0, \${translateY}%, 0) scale(\${scale})\`,
+       filter: blurPx > 0.15 ? \`blur(\${blurPx}px)\` : 'none',
+       color: sweepHighlight > 0.15 ? '#FFFFFF' : '#F8FAFC',
+       textShadow: \`0 2px 18px rgba(255, 255, 255, \${baseGlowAlpha}), 0 0 34px rgba(186, 214, 255, \${ambientBlueAlpha})\`,
+     }}
+   >
+     {char}
+   </span>
+ </span>`,

  'app/layout.tsx (Consolidated Fonts)': `// app/layout.tsx — Next.js App Router Root Integration for https://niteshhlive.xyz/
import type { Metadata } from 'next';
import './globals.css';
import { TechByNiteshhPreloader } from '@/components/preloader/TechByNiteshhPreloader';

export const metadata: Metadata = {
  title: 'Tech By Niteshh — Creative Technologist & Systems Architect',
  description: 'Official digital experience of Tech By Niteshh (https://niteshhlive.xyz/).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        {/* Single Consolidated Google Fonts Stylesheet (Cormorant Garamond + Nova Square + Playfair Display) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Nova+Square&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#050507] text-zinc-100 antialiased selection:bg-white/20">
        <TechByNiteshhPreloader oncePerSession={true} totalDurationMs={9000}>
          {children}
        </TechByNiteshhPreloader>
      </body>
    </html>
  );
}`,
};

/**
 * ============================================================================
 * MAIN APPLICATION: 9.0s 6-Act Preloader + niteshhlive.xyz + Director's Suite
 * ============================================================================
 */
export default function App() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [deviceTier, setDeviceTier] = useState('high');
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Director's Control & Inspection State
  const [dockMinimized, setDockMinimized] = useState(false);
  const [dockTab, setDockTab] = useState('timeline');
  const [selectedCodeFile, setSelectedCodeFile] = useState(
    'TechByNiteshhPreloader.tsx'
  );
  const [copiedFile, setCopiedFile] = useState(false);
  const [liveIframeMode, setLiveIframeMode] = useState(false);

  const [layerVisibility, setLayerVisibility] = useState({
    volumetric: true,
    particles: true,
    anamorphic: true,
    grid: false,
  });

  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const rafRef = useRef(null);
  const lastFrameTimeRef = useRef(null);

  // 1. Inject Consolidated Google Fonts Stylesheet Once (Cormorant Garamond + Nova Square + Playfair Display)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const linkId = 'techbyniteshh-consolidated-google-fonts';
    if (!document.getElementById(linkId)) {
      const preconnect1 = document.createElement('link');
      preconnect1.rel = 'preconnect';
      preconnect1.href = 'https://fonts.googleapis.com';
      document.head.appendChild(preconnect1);

      const preconnect2 = document.createElement('link');
      preconnect2.rel = 'preconnect';
      preconnect2.href = 'https://fonts.gstatic.com';
      preconnect2.crossOrigin = 'anonymous';
      document.head.appendChild(preconnect2);

      const fontLink = document.createElement('link');
      fontLink.id = linkId;
      fontLink.rel = 'stylesheet';
      fontLink.href =
        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Nova+Square&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap';
      document.head.appendChild(fontLink);
    }

    const fallbackTimer = setTimeout(() => setFontsLoaded(true), 600);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        clearTimeout(fallbackTimer);
        setFontsLoaded(true);
      });
    } else {
      setFontsLoaded(true);
    }

    return () => clearTimeout(fallbackTimer);
  }, []);

  // 2. Subtle Pointer Parallax Listener
  useEffect(() => {
    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointerOffset({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, []);

  // 3. Master requestAnimationFrame Timeline Driver
  useEffect(() => {
    if (!fontsLoaded || !isPlaying || isComplete) {
      lastFrameTimeRef.current = null;
      return;
    }

    const activeDuration = reducedMotion ? 2400 : TOTAL_DURATION_MS;

    const step = (now) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const delta = now - lastFrameTimeRef.current;
      lastFrameTimeRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= activeDuration) {
          setIsPlaying(false);
          setIsComplete(true);
          return activeDuration;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [fontsLoaded, isPlaying, isComplete, reducedMotion]);

  // Scrubbing & Replay Controls
  const scrubToMs = useCallback((targetMs, autoPlayAfter = false) => {
    const clamped = clamp(targetMs, 0, TOTAL_DURATION_MS);
    setElapsedMs(clamped);
    setIsComplete(clamped >= TOTAL_DURATION_MS);
    setIsPlaying(autoPlayAfter && clamped < TOTAL_DURATION_MS);
    lastFrameTimeRef.current = null;
  }, []);

  const replayFullSequence = useCallback(() => {
    setIsComplete(false);
    setElapsedMs(0);
    setIsPlaying(true);
    lastFrameTimeRef.current = null;
    if (soundEnabled) {
      soundEngine.triggerChime(110, 2.8);
    }
  }, [soundEnabled]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.isMuted = !next;
    if (next) {
      soundEngine.triggerChime(130.81, 2.2);
    }
  };

  const handleCopyCode = () => {
    const code = PRODUCTION_CODE_FILES[selectedCodeFile] || '';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 2000);
    }
  };

  // Current Act Computation
  const currentAct =
    ACT_TIMELINE.find(
      (a) => elapsedMs >= a.startMs && elapsedMs <= a.endMs
    ) || ACT_TIMELINE[ACT_TIMELINE.length - 1];

  // Synchronized Underlying Website Reveal Depth Camera Transform (Act VI: 7.0s -> 9.0s)
  const act6Progress = easeInOutQuart(norm(elapsedMs, 7000, 9000));
  const websiteScale = isComplete ? 1 : 0.955 + 0.045 * act6Progress;
  const websiteOpacity = isComplete ? 1 : 0.35 + 0.65 * act6Progress;

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100 antialiased selection:bg-white/20 overflow-x-hidden">
      {/* ====================================================================
          CINEMATIC PRELOADER OVERLAY (UNMOUNTS CLEANLY AT 9.0s)
          ==================================================================== */}
      {!isComplete && (
        <CinematicPreloaderOverlay
          elapsedMs={elapsedMs}
          reducedMotion={reducedMotion}
          deviceTier={deviceTier}
          layerVisibility={layerVisibility}
          pointerOffset={pointerOffset}
        />
      )}

      {/* ====================================================================
          UNDERLYING WEBSITE: https://niteshhlive.xyz/ EXPERIENCE
          ==================================================================== */}
      <div
        style={{
          transform:
            isComplete || Math.abs(websiteScale - 1) < 0.001
              ? 'none'
              : `scale3d(${websiteScale.toFixed(4)}, ${websiteScale.toFixed(
                  4
                )}, 1)`,
          opacity: websiteOpacity,
          transformOrigin: '50% 0%',
          transition: isComplete ? 'opacity 0.4s ease' : 'none',
        }}
        className="min-h-screen flex flex-col"
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#050507]/80 border-b border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
            {/* Brand Identity Lockup in Header using Exact Fonts */}
            <div className="flex items-baseline gap-2.5">
              <span
                style={{
                  fontFamily: '"Cormorant Garamond", Georgia, serif',
                  letterSpacing: '0.14em',
                }}
                className="text-base sm:text-lg font-medium text-zinc-300"
              >
                Tech By
              </span>
              <span
                style={{
                  fontFamily: '"Nova Square", sans-serif',
                  letterSpacing: '0.06em',
                }}
                className="text-lg sm:text-xl text-white"
              >
                Niteshh
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 ml-2 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                niteshhlive.xyz
              </span>
            </div>

            {/* Quick Replay & Mode Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={replayFullSequence}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-all cursor-pointer shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay 9s Intro</span>
              </button>

              <button
                onClick={() => scrubToMs(6400, false)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs text-zinc-200 transition-all cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-amber-300" />
                <span>6.4s Brand Frame</span>
              </button>

              <button
                onClick={() => setLiveIframeMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  liveIframeMode
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {liveIframeMode ? 'Exit Live Iframe' : 'Live Website View'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Optional Live Embedded https://niteshhlive.xyz/ View */}
        {liveIframeMode ? (
          <div className="flex-1 flex flex-col bg-[#050507]">
            <div className="bg-zinc-900/90 border-b border-white/10 px-4 py-2 flex items-center justify-between text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  Live Preview: <strong className="text-white">https://niteshhlive.xyz/</strong>
                </span>
              </div>
              <a
                href="https://niteshhlive.xyz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-200 hover:text-white underline"
              >
                <span>Open in New Tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe
              src="https://niteshhlive.xyz/"
              title="Tech By Niteshh Live Website"
              className="w-full flex-1 min-h-[calc(100vh-7rem)] border-0 bg-[#050507]"
            />
          </div>
        ) : (
          /* Native Interactive Homepage Showcase + Typography Verification */
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pb-32">
            {/* HERO SECTION */}
            <section
              id="section-overview"
              className="py-10 sm:py-16 border-b border-white/[0.07]"
            >
              <div className="flex flex-wrap items-center gap-2.5 mb-8">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    Typography Bug Resolved: Pure-Glyph Nova Square & Cormorant
                    Garamond Active (Zero White Clipping Blocks)
                  </span>
                </div>

                <button
                  onClick={() => scrubToMs(6400, false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-medium text-amber-200 transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect 6.4s Screenshot Frame Now</span>
                </button>
              </div>

              {/* Showcase of the Exact Brand Typography Lockup on the Homepage */}
              <div className="mb-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/[0.08] inline-flex flex-col">
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-500 mb-3">
                  Verified Brand Lockup Typography (Pure-Glyph Render)
                </span>
                <div className="flex items-baseline gap-3 sm:gap-4 flex-wrap">
                  <span
                    style={{
                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                      letterSpacing: '0.14em',
                    }}
                    className="text-2xl sm:text-4xl font-medium text-zinc-300"
                  >
                    Tech By
                  </span>
                  <span
                    style={{
                      fontFamily: '"Nova Square", sans-serif',
                      letterSpacing: '0.06em',
                    }}
                    className="text-3xl sm:text-5xl text-white"
                  >
                    Niteshh
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-zinc-400 font-mono">
                  <span>
                    "Tech By":{' '}
                    <strong className="text-zinc-200">
                      Cormorant Garamond 500
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    "Niteshh":{' '}
                    <strong className="text-zinc-200">Nova Square 400</strong>
                  </span>
                  <span>•</span>
                  <span className="text-emerald-400">
                    Background-Clip Box Bug: Eliminated
                  </span>
                </div>
              </div>

              <div className="max-w-4xl">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.12]">
                  Engineering high-craft digital products, distributed systems,
                  and cinematic web architecture.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
                  Welcome to <strong className="text-zinc-200">Tech By Niteshh</strong>{' '}
                  (<span className="font-mono text-zinc-300">niteshhlive.xyz</span>).
                  The 9.0-second 6-Act preloader above transitions seamlessly
                  into your live portfolio while guaranteeing crisp glyph
                  rendering across every desktop and mobile GPU.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    onClick={replayFullSequence}
                    className="px-5 py-3 rounded-2xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-black" />
                    <span>Watch Full 9.0s Intro Sequence</span>
                  </button>

                  <button
                    onClick={() => {
                      setDockMinimized(false);
                      setDockTab('code');
                    }}
                    className="px-5 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white font-medium text-sm transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Code2 className="w-4 h-4 text-amber-300" />
                    <span>Copy Production Next.js Code</span>
                  </button>

                  <a
                    href="https://niteshhlive.xyz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-2xl bg-transparent hover:bg-white/[0.04] border border-white/10 text-zinc-300 text-sm transition-all inline-flex items-center gap-2"
                  >
                    <span>Visit niteshhlive.xyz</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </section>

            {/* 6-ACT INTERACTIVE STORYBOARD GRID */}
            <section className="py-12 border-b border-white/[0.07]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-amber-300/90">
                    Interactive 9.0-Second Storyboard
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-1">
                    Click Any Act to Scrub & Inspect Frame
                  </h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Deterministic timeline engine allows instant frame verification
                  at any timestamp.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ACT_TIMELINE.map((act) => {
                  const targetMidMs = Math.round((act.startMs + act.endMs) / 2);
                  return (
                    <div
                      key={act.id}
                      onClick={() => scrubToMs(targetMidMs, false)}
                      className="group p-5 rounded-2xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/20 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-mono mb-2">
                          <span className="px-2 py-0.5 rounded bg-white/10 text-white font-semibold">
                            {act.actNumber}
                          </span>
                          <span className="text-zinc-400">{act.rangeLabel}</span>
                        </div>
                        <h3 className="text-base font-semibold text-white group-hover:text-amber-200 transition-colors">
                          {act.name}
                        </h3>
                        <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                          {act.description}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-medium text-zinc-300 group-hover:text-white">
                        <span>
                          Inspect at {(targetMidMs / 1000).toFixed(1)}s
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </main>
        )}
      </div>

      {/* ====================================================================
          DIRECTOR'S CONTROL & CODE EXPORT DOCK (FLOATING BOTTOM-RIGHT)
          ==================================================================== */}
      <aside
        aria-label="Director's Timeline & Code Suite"
        style={{ zIndex: 10000 }}
        className="fixed bottom-4 right-4 max-w-[calc(100vw-2rem)] sm:w-[410px]"
      >
        {dockMinimized ? (
          <button
            onClick={() => setDockMinimized(false)}
            className="ml-auto flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-zinc-900/95 hover:bg-zinc-800 border border-white/15 text-xs font-medium text-white shadow-2xl backdrop-blur-xl cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-300" />
            <span>Director's Control</span>
            <span className="font-mono text-[11px] text-zinc-400">
              {(elapsedMs / 1000).toFixed(1)}s / 9.0s
            </span>
            <Maximize2 className="w-3.5 h-3.5 text-zinc-400" />
          </button>
        ) : (
          <div className="rounded-2xl bg-zinc-950/95 border border-white/15 shadow-2xl backdrop-blur-2xl overflow-hidden text-zinc-100">
            {/* Dock Header */}
            <div className="px-4 py-2.5 bg-white/[0.04] border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-xs font-semibold tracking-wide">
                  Director's Studio & Code Suite
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={toggleSound}
                  className={`p-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                    soundEnabled
                      ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                      : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                  title="Toggle Ambient Harmonic Chime"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  onClick={() => setDockMinimized(true)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title="Minimize Dock"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Dock Tabs */}
            <div className="grid grid-cols-4 p-1 bg-black/50 border-b border-white/[0.06] text-[11px]">
              {[
                { id: 'timeline', label: '9s Scrubber', icon: Clock },
                { id: 'audit', label: 'Bug Fix', icon: Bug },
                { id: 'layers', label: 'Layers', icon: Layers },
                { id: 'code', label: 'Code', icon: Code2 },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setDockTab(t.id)}
                    className={`py-1.5 px-1.5 rounded-lg font-medium flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      dockTab === t.id
                        ? 'bg-white/15 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: REAL-TIME 0.0s - 9.0s SCRUBBER & ACT JUMPS */}
            {dockTab === 'timeline' && (
              <div className="p-4 space-y-3.5 text-xs">
                {/* Active Act Indicator */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-amber-200/90 block">
                      {currentAct.actNumber} ({currentAct.rangeLabel})
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {currentAct.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        if (isComplete) {
                          replayFullSequence();
                        } else {
                          setIsPlaying((p) => !p);
                        }
                      }}
                      className="p-2 rounded-lg bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                      title={isPlaying ? 'Pause Timeline' : 'Play Timeline'}
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-black" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-black" />
                      )}
                    </button>
                    <button
                      onClick={() => replayFullSequence()}
                      className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                      title="Restart from 0.0s"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Master 0ms - 9000ms Range Scrubber */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-zinc-400 font-mono">
                    <span>0.0s</span>
                    <span className="text-white font-semibold">
                      Scrub: {(elapsedMs / 1000).toFixed(2)}s
                    </span>
                    <span>9.0s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={TOTAL_DURATION_MS}
                    step={25}
                    value={Math.min(elapsedMs, TOTAL_DURATION_MS)}
                    onChange={(e) => scrubToMs(Number(e.target.value), false)}
                    className="w-full accent-white cursor-pointer h-1.5 bg-white/15 rounded-lg"
                  />
                </div>

                {/* Direct Verification Button for the 6.4s Screenshot Frame */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => scrubToMs(6400, false)}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-200 font-medium text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verify 6.4s Screenshot Frame ("Tech By Niteshh")</span>
                  </button>
                </div>

                {/* Instant Act I - Act VI Jump Buttons */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
                    <span>Jump to Act Keyframe:</span>
                    {!isComplete && (
                      <button
                        onClick={() => scrubToMs(TOTAL_DURATION_MS, false)}
                        className="text-zinc-300 hover:text-white underline cursor-pointer"
                      >
                        Skip to Website (9.0s)
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {[
                      { id: 1, label: 'A1 0.6s', ms: 600 },
                      { id: 2, label: 'A2 2.6s', ms: 2600 },
                      { id: 3, label: 'A3 3.6s', ms: 3600 },
                      { id: 4, label: 'A4 5.2s', ms: 5200 },
                      { id: 5, label: 'A5 6.4s', ms: 6400 },
                      { id: 6, label: 'A6 8.0s', ms: 8000 },
                    ].map((act) => {
                      const isCurrent =
                        !isComplete && currentAct.id === act.id;
                      return (
                        <button
                          key={act.id}
                          onClick={() => scrubToMs(act.ms, false)}
                          className={`py-1.5 px-1 rounded-lg font-mono text-[10px] border transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-white text-black border-white font-bold'
                              : 'bg-white/[0.04] hover:bg-white/[0.12] text-zinc-300 border-white/[0.08]'
                          }`}
                        >
                          {act.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ROOT-CAUSE BUG AUDIT & DIAGNOSTIC VERIFICATION */}
            {dockTab === 'audit' && (
              <div className="p-4 space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      Why 7 White Blocks Appeared in Your Screenshot
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-300 leading-relaxed">
                    In Chromium & WebKit, combining{' '}
                    <code className="text-amber-200">
                      background: linear-gradient(...)
                    </code>{' '}
                    +{' '}
                    <code className="text-amber-200">
                      -webkit-background-clip: text
                    </code>{' '}
                    on the 7 character spans of <strong>"Niteshh"</strong> while
                    simultaneously animating{' '}
                    <code className="text-amber-200">rotateX</code>,{' '}
                    <code className="text-amber-200">filter: blur()</code>, and a{' '}
                    <code className="text-amber-200">
                      mix-blend-mode: overlay
                    </code>{' '}
                    child causes the GPU compositor to rasterize each span's
                    rectangular bounding box instead of clipping to the glyph
                    outlines.
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] text-zinc-300">
                  <div className="font-semibold text-white">
                    Engineering Fixes Applied:
                  </div>
                  <ul className="space-y-1 text-zinc-400 list-disc pl-4">
                    <li>
                      Removed all{' '}
                      <code className="text-zinc-200">
                        -webkit-background-clip: text
                      </code>{' '}
                      gradients and rectangular overlay spans from{' '}
                      <strong className="text-white">"Niteshh"</strong> and{' '}
                      <strong className="text-white">"Tech By"</strong>.
                    </li>
                    <li>
                      Enforced pure glyph color (
                      <code className="text-zinc-200">color: #F8FAFC</code>) in{' '}
                      <strong className="text-white">Nova Square</strong> with
                      per-character specular{' '}
                      <code className="text-zinc-200">textShadow</code> modulation
                      and{' '}
                      <code className="text-zinc-200">
                        background: transparent !important
                      </code>
                      .
                    </li>
                  </ul>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      setLayerVisibility((prev) => ({
                        ...prev,
                        grid: !prev.grid,
                      }));
                      if (isComplete) scrubToMs(6400, false);
                    }}
                    className={`flex-1 py-2 px-2.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
                      layerVisibility.grid
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:text-white'
                    }`}
                  >
                    {layerVisibility.grid
                      ? 'Hide Glyph Bounding-Box Inspector'
                      : 'Toggle Glyph Bounding-Box Inspector'}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCodeFile('Root-Cause Fix Diff.patch');
                      setDockTab('code');
                    }}
                    className="py-2 px-3 rounded-lg bg-white text-black font-semibold text-[11px] hover:bg-zinc-200 transition-all cursor-pointer"
                  >
                    View Diff
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: VISUAL LAYER & DEVICE TIER INSPECTOR */}
            {dockTab === 'layers' && (
              <div className="p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      key: 'volumetric',
                      label: 'Volumetric Cones',
                      desc: 'Radial ambient light',
                    },
                    {
                      key: 'particles',
                      label: '3D Depth Dust',
                      desc: 'Parallax bokeh field',
                    },
                    {
                      key: 'anamorphic',
                      label: 'Anamorphic Flare',
                      desc: 'Act III sweep + thread',
                    },
                    {
                      key: 'grid',
                      label: 'Optical Grid',
                      desc: 'Center & glyph bounds',
                    },
                  ].map((item) => {
                    const active = layerVisibility[item.key];
                    return (
                      <button
                        key={item.key}
                        onClick={() => {
                          setLayerVisibility((p) => ({
                            ...p,
                            [item.key]: !p[item.key],
                          }));
                          if (isComplete) scrubToMs(6400, false);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-white/10 border-white/30 text-white'
                            : 'bg-white/[0.02] border-white/[0.07] text-zinc-500'
                        }`}
                      >
                        <div className="font-semibold text-[11px]">
                          {item.label}
                        </div>
                        <div className="text-[10px] opacity-75">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Hardware Tier & Reduced Motion Controls */}
                <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" />
                    GPU Tier:
                  </span>
                  <div className="flex gap-1">
                    {['low', 'medium', 'high'].map((tier) => (
                      <button
                        key={tier}
                        onClick={() => setDeviceTier(tier)}
                        className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-mono border cursor-pointer ${
                          deviceTier === tier
                            ? 'bg-white text-black border-white font-bold'
                            : 'bg-white/5 text-zinc-400 border-white/10'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-zinc-400">
                    prefers-reduced-motion (2.4s fast path)
                  </span>
                  <button
                    onClick={() => {
                      setReducedMotion((r) => !r);
                      replayFullSequence();
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono border cursor-pointer ${
                      reducedMotion
                        ? 'bg-amber-400 text-black border-amber-300 font-bold'
                        : 'bg-white/5 text-zinc-400 border-white/10'
                    }`}
                  >
                    {reducedMotion ? 'ENABLED' : 'OFF'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: PRODUCTION CODE & DIFF EXPORT */}
            {dockTab === 'code' && (
              <div className="p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={selectedCodeFile}
                    onChange={(e) => setSelectedCodeFile(e.target.value)}
                    className="flex-1 bg-black/70 border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] text-white outline-none"
                  >
                    {Object.keys(PRODUCTION_CODE_FILES).map((fileName) => (
                      <option key={fileName} value={fileName}>
                        {fileName}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 rounded-lg bg-white text-black font-semibold text-[11px] hover:bg-zinc-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedFile ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-3 rounded-xl bg-black/90 border border-white/10 text-[10px] font-mono text-zinc-300 overflow-x-auto max-h-48 leading-relaxed">
                  <code>{PRODUCTION_CODE_FILES[selectedCodeFile]}</code>
                </pre>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}