import React, { useEffect, useState, useRef, useCallback } from 'react';

export interface PreloaderProps {
  children?: React.ReactNode;
  oncePerSession?: boolean;
  totalDurationMs?: number;
  onComplete?: () => void;
}

const SESSION_KEY = 'techbyniteshh_signal_loader_seen';

/**
 * Signal Descent Brief Black Loader
 * Shows existing wordmark/logo, thin accent progress line, and mono percentage
 * while preloading the scene. Fades smoothly to reveal the Hero section with zero FOUC.
 */
export const TechByNiteshhPreloader: React.FC<PreloaderProps> = ({
  children,
  oncePerSession = true,
  totalDurationMs = 1500,
  onComplete,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [isComplete, setIsComplete] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && oncePerSession) {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    }
    return false;
  });
  const [isFading, setIsFading] = useState<boolean>(false);

  const handleFinish = useCallback(() => {
    setIsFading(true);
    setTimeout(() => {
      setIsComplete(true);
      if (oncePerSession && typeof window !== 'undefined') {
        sessionStorage.setItem(SESSION_KEY, 'true');
      }
      if (onComplete) onComplete();
    }, 400);
  }, [oncePerSession, onComplete]);

  // Keyboard shortcut: ESC to skip immediately
  useEffect(() => {
    if (isComplete) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isComplete, handleFinish]);

  useEffect(() => {
    if (isComplete) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let startTime: number | null = null;
    let animId: number;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / totalDurationMs) * 100));

      setProgress(pct);

      if (elapsed < totalDurationMs) {
        animId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        document.body.style.overflow = prevOverflow;
        handleFinish();
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      document.body.style.overflow = prevOverflow;
    };
  }, [isComplete, totalDurationMs, handleFinish]);

  return (
    <>
      {!isComplete && (
        <div
          role="status"
          aria-live="polite"
          aria-label="Preloading TechByNiteshh Signal Descent"
          className={`fixed inset-0 z-[99999] bg-[#07090D] flex flex-col items-center justify-center transition-opacity duration-400 ease-out select-none ${
            isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Subtle radial ambient background glow */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-[#FF8A24]/[0.04] blur-[120px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6">
            {/* Wordmark Logo */}
            <div className="flex items-center gap-3.5 mb-8">
              <img
                src="/channels4_profile.jpg"
                alt="TechByNiteshh Logo"
                className="w-11 h-11 rounded-full object-cover border border-white/20 shadow-lg shadow-[#FF8A24]/10"
              />
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg text-white tracking-wide leading-none">
                  TechByNiteshh
                </span>
                <span className="font-mono text-[10px] text-[#A3ADBA] tracking-widest mt-1">
                  NITESH CHAURASIYA
                </span>
              </div>
            </div>

            {/* Thin Accent-Colored Progress Line */}
            <div className="w-full max-w-[260px] h-[2px] bg-white/[0.08] rounded-full overflow-hidden relative mb-4">
              <div
                className="h-full bg-[#FF8A24] transition-all duration-75 ease-out shadow-[0_0_12px_#FF8A24]"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Mono Status & Percentage */}
            <div className="flex items-center justify-between w-full max-w-[260px] font-mono text-[11px] text-[#A3ADBA]">
              <span className="tracking-widest flex items-center gap-1.5 text-white/70">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FF8A24] animate-pulse" />
                SIGNAL ACQUISITION
              </span>
              <span className="text-[#FF8A24] font-semibold tracking-wider tabular-nums">
                {progress.toString().padStart(2, '0')}%
              </span>
            </div>
          </div>

          {/* Discreet ESC Skip Hint */}
          <div className="absolute bottom-8 font-mono text-[10px] text-slate-500 tracking-wider">
            [ESC TO SKIP]
          </div>
        </div>
      )}

      {/* Underlying Page Rendered in place */}
      {children}
    </>
  );
};
