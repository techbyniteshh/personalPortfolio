/**
 * Scrolls accurately to a section even when `.story-chapter` containers
 * use `position: sticky` on desktop viewports.
 */
export function scrollToSection(id: string, behavior: ScrollBehavior = 'smooth'): void {
  if (typeof window === 'undefined') return;
  const cleanId = id.replace(/^#/, '');
  const el = document.getElementById(cleanId);
  if (!el) return;

  const chapter = el.closest('.story-chapter') as HTMLElement | null;
  if (chapter && chapter.parentElement) {
    let targetY = chapter.parentElement.getBoundingClientRect().top + window.scrollY;
    for (const sibling of Array.from(chapter.parentElement.children)) {
      if (sibling === chapter) break;
      targetY += (sibling as HTMLElement).offsetHeight;
    }
    window.scrollTo({ top: Math.max(0, targetY), behavior });
    return;
  }

  el.scrollIntoView({ behavior });
}
