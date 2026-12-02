import { useEffect } from 'react';

export function useScrollReveal() {
  useEffect(() => {
    const revealElement = (el: Element) => {
      el.classList.add('revealed');
    };

    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    // Legitimate accessibility / compatibility fallback
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      elements.forEach(revealElement);
      return;
    }

    // Immediately reveal elements already within or near the initial viewport on mount
    const windowH = typeof window !== 'undefined' ? window.innerHeight || 800 : 800;
    elements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= windowH + 80) {
        revealElement(el);
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    elements.forEach((el) => {
      if (!el.classList.contains('revealed')) {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);
}
