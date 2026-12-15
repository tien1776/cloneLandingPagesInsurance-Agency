'use client';

import { useEffect, useRef } from 'react';
import { useMenu } from './MenuProvider';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '../i18n/LanguageProvider';

const LINKS = [
  ['coverage', '#coverage', '01'],
  ['agents', '#agents', '02'],
  ['claims', '#claims', '03'],
  ['how', '#how-it-works', '04'],
  ['faq', '#faq', '05'],
  ['about', '#about', '06'],
];

export default function MenuOverlay() {
  const { open, closeMenu } = useMenu();
  const { copy } = useLanguage();
  const overlayRef = useRef(null);
  const closeBtnRef = useRef(null);
  const shouldReturnFocus = useRef(true);

  useEffect(() => {
    if (!open) return undefined;

    const opener = document.activeElement;
    const overlay = overlayRef.current;
    shouldReturnFocus.current = true;
    document.body.classList.add('menu-open');
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== 'Tab' || !overlay) return;

      const focusable = Array.from(overlay.querySelectorAll('a[href], button:not([disabled])'))
        .filter((el) => el.getClientRects().length > 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !overlay.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !overlay.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('menu-open');
      // Link clicks set this to false so the browser can move focus to the target section.
      if (shouldReturnFocus.current && typeof opener?.focus === 'function') opener.focus();
    };
  }, [open, closeMenu]);

  const closeFromLink = () => {
    shouldReturnFocus.current = false;
    closeMenu();
  };

  return (
    <div
      className="menu-overlay"
      id="menuOverlay"
      role="dialog"
      aria-modal="true"
      aria-label={copy.menu.dialogAria}
      hidden={!open}
      ref={overlayRef}
    >
      <div className="menu-head">
        <a className="brand brand--light" href="#top" aria-label={copy.common.brandAria} onClick={closeFromLink}>
          <svg className="icon" aria-hidden="true"><use href="#i-shield" /></svg><span>NavSav</span>
        </a>
        <button className="menu-close" id="menuClose" type="button" aria-label={copy.common.closeMenu} ref={closeBtnRef} onClick={closeMenu}>
          <svg className="icon" aria-hidden="true"><use href="#i-close" /></svg>
        </button>
      </div>
      <nav className="menu-nav" aria-label={copy.menu.navAria}>
        {LINKS.map(([key, href, num]) => (
          <a key={href} href={href} onClick={closeFromLink}><span>{num}</span>{copy.menu.links[key]}</a>
        ))}
      </nav>
      <div className="menu-foot">
        <a className="btn btn--amber" href="#quote" onClick={closeFromLink}>
          {copy.common.getQuote} <span className="btn-round btn-round--dark" aria-hidden="true"><svg className="icon"><use href="#i-arrow-up-right" /></svg></span>
        </a>
        <a className="menu-phone" href="tel:+18888001475">{copy.common.phone}</a>
        <LanguageToggle />
      </div>
    </div>
  );
}
