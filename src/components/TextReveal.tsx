import React, { useEffect, useRef, useState } from 'react';

export interface TextRevealProps {
  text?: string;
  children?: React.ReactNode;
  variant?: 'mask' | 'typewriter';
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  highlight?: string;
  highlightClassName?: string;
  staggerMs?: number;
  typeSpeedMs?: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  text,
  children,
  variant = 'mask',
  as: Tag = 'div',
  className = '',
  highlight,
  highlightClassName = 'text-[#FF8A24]',
  staggerMs = 45,
  typeSpeedMs = 24,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [isVisible, setIsVisible] = useState<boolean>(() => prefersReducedMotion());
  const [typedCount, setTypedCount] = useState<number>(0);

  const resolvedText =
    typeof text === 'string'
      ? text
      : typeof children === 'string'
      ? children
      : '';

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(media.matches);
      if (media.matches) setIsVisible(true);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || isVisible) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= (window.innerHeight || 800) + 40) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, isVisible]);

  // Typewriter character loop
  useEffect(() => {
    if (variant !== 'typewriter' || reducedMotion || !isVisible || !resolvedText) {
      return;
    }
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      setTypedCount(idx);
      if (idx >= resolvedText.length) {
        window.clearInterval(interval);
      }
    }, typeSpeedMs);

    return () => window.clearInterval(interval);
  }, [variant, reducedMotion, isVisible, resolvedText, typeSpeedMs]);

  // Typewriter variant
  if (variant === 'typewriter') {
    if (reducedMotion) {
      return <Tag className={className}>{resolvedText || children}</Tag>;
    }

    const visibleSlice = resolvedText.slice(0, typedCount);
    const isTypingDone = typedCount >= resolvedText.length;

    return (
      <Tag
        ref={containerRef as React.RefObject<never>}
        className={className}
      >
        <span>{visibleSlice}</span>
        {!isTypingDone && (
          <span
            aria-hidden="true"
            className="inline-block w-[2px] h-[1em] ml-1 bg-[#FF8A24] animate-pulse align-middle"
          />
        )}
      </Tag>
    );
  }

  // Mask variant (reduced motion -> immediate render)
  if (reducedMotion) {
    if (resolvedText && highlight && resolvedText.includes(highlight)) {
      const [before, after] = resolvedText.split(highlight);
      return (
        <Tag className={className}>
          {before}
          <span className={highlightClassName}>{highlight}</span>
          {after}
        </Tag>
      );
    }
    return <Tag className={className}>{resolvedText || children}</Tag>;
  }

  // Word-by-word mask reveal when text is a string
  if (resolvedText) {
    const words = resolvedText.split(' ');
    const highlightWords = highlight ? highlight.split(' ') : [];
    const highlightStartIndex =
      highlight && resolvedText.includes(highlight)
        ? resolvedText.slice(0, resolvedText.indexOf(highlight)).trim().split(' ').filter(Boolean).length
        : -1;

    return (
      <Tag
        ref={containerRef as React.RefObject<never>}
        className={className}
      >
        {words.map((word, idx) => {
          const isHighlighted =
            highlightStartIndex !== -1 &&
            idx >= highlightStartIndex &&
            idx < highlightStartIndex + highlightWords.length;

          return (
            <span
              key={`${word}-${idx}`}
              className="inline-block overflow-hidden align-bottom"
              style={{ marginRight: idx < words.length - 1 ? '0.26em' : undefined }}
            >
              <span
                className={`inline-block transition-[transform,opacity] duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                  isHighlighted ? highlightClassName : ''
                }`}
                style={{
                  transform: isVisible ? 'translateY(0%)' : 'translateY(105%)',
                  opacity: isVisible ? 1 : 0,
                  transitionDelay: `${idx * staggerMs}ms`,
                }}
              >
                {word}
              </span>
            </span>
          );
        })}
      </Tag>
    );
  }

  // Fallback block mask for arbitrary JSX children
  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={`overflow-hidden ${className}`}
    >
      <span
        className="inline-block transition-[transform,opacity] duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        style={{
          transform: isVisible ? 'translateY(0%)' : 'translateY(100%)',
          opacity: isVisible ? 1 : 0,
        }}
      >
        {children}
      </span>
    </Tag>
  );
};
