'use client';

import { useLanguage } from '../i18n/LanguageProvider';

const CARRIERS = ['Travelers', 'Progressive', 'Allstate', 'Nationwide', 'Liberty Mutual', 'Safeco'];

export default function TrustStrip() {
  const { copy } = useLanguage();
  const t = copy.trust;

  return (
    <section className="trust" aria-label={t.sectionAria}>
      <div className="container trust-inner">
        <p className="trust-copy"><span className="trust-dot" aria-hidden="true" />{t.prefix} <strong>{t.strong}</strong></p>
        <ul className="carrier-list" aria-label={t.listAria}>
          {CARRIERS.map((carrier) => <li key={carrier}>{carrier}</li>)}
        </ul>
      </div>
    </section>
  );
}
