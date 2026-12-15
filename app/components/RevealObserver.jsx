'use client';

import { useEffect } from 'react';

/* Adds .is-visible to [data-reveal] elements as they scroll into view. */
export default function RevealObserver() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const showAll = () => els.forEach((el) => el.classList.add('is-visible'));

    let observer = null;
    if (!('IntersectionObserver' in window) || reduce.matches) {
      showAll();
    } else {
      observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      els.forEach((el) => observer.observe(el));
    }

    const onPreferenceChange = () => {
      if (reduce.matches) showAll();
    };
    reduce.addEventListener?.('change', onPreferenceChange);

    return () => {
      reduce.removeEventListener?.('change', onPreferenceChange);
      observer?.disconnect();
    };
  }, []);

  return null;
}
