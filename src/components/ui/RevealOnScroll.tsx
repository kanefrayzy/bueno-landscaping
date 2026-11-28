'use client';

import { useEffect } from 'react';

const PENDING = '[data-reveal]:not([data-revealed])';

/**
 * Fades [data-reveal] blocks in as they scroll into view. It sits in the root layout, which
 * stays mounted when the visitor moves between pages, so it also watches the DOM for blocks
 * that a newly opened page adds. Without that they would stay hidden after navigation.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window) || !('MutationObserver' in window)) return;

    document.documentElement.dataset.motion = '';

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.revealed = '';
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08 },
    );

    const observeWithin = (root: ParentNode) => root.querySelectorAll(PENDING).forEach((element) => observer.observe(element));
    observeWithin(document);

    const added = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(PENDING)) observer.observe(node);
          observeWithin(node);
        });
      }
    });
    added.observe(document.body, { childList: true, subtree: true });

    return () => {
      added.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
