'use client';

import { useLanguage } from '../i18n/LanguageProvider';

export default function Footer() {
  const { copy } = useLanguage();
  const f = copy.footer;

  return (
    <footer className="footer" id="about">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a className="brand brand--light" href="#top" aria-label={copy.common.brandAria}>
              <svg className="icon" aria-hidden="true"><use href="#i-shield" /></svg><span>NavSav</span>
            </a>
            <p>{f.blurb}</p>
            <p className="footer-contact">
              <a href="tel:+18888001475">{copy.common.phone}</a><br />
              <a href="mailto:hello@navsav.example">hello@navsav.example</a>
            </p>
          </div>

          <nav className="footer-cols" aria-label={f.navAria}>
            {f.columns.map((column) => (
              <div key={column.heading}>
                <h3>{column.heading}</h3>
                <ul>
                  {column.links.map(([href, label]) => <li key={label}><a href={href}>{label}</a></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <p>{f.copyright}</p>
          <a className="back-top" href="#top">{copy.common.backToTop} <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
