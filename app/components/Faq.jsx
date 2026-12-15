'use client';

import { useLanguage } from '../i18n/LanguageProvider';

export default function Faq() {
  const { copy } = useLanguage();
  const t = copy.faq;

  return (
    <section className="section faq" id="faq" aria-labelledby="faqTitle">
      <div className="container faq-layout">
        <div className="faq-head" data-reveal="">
          <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />{t.eyebrow}</p>
          <h2 className="h2" id="faqTitle">{t.title}<span className="amber">.</span></h2>
          <p className="lead">{t.leadBefore} <a className="inline-link" href="tel:+18888001475">{copy.common.phone}</a> {t.leadAfter}</p>
        </div>

        <div className="faq-list" data-reveal="">
          {t.items.map((item, index) => (
            <details key={item.q} name="faq" open={index === 0}>
              <summary><span>{item.q}</span><span className="faq-icon" aria-hidden="true"><svg className="icon"><use href="#i-plus" /></svg></span></summary>
              <div className="faq-answer"><p>{item.a}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
