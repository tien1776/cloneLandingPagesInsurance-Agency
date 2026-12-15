'use client';

import { useLanguage } from '../i18n/LanguageProvider';

export default function Claims() {
  const { copy } = useLanguage();
  const c = copy.claims;

  return (
    <section className="claims" id="claims" aria-labelledby="claimsTitle">
      <img className="claims-bg" src="/assets/scene-home.jpg" alt="" aria-hidden="true" loading="lazy" />
      <div className="claims-overlay" aria-hidden="true" />
      <div className="container claims-inner">
        <div className="claims-copy" data-reveal="">
          <p className="eyebrow eyebrow--light"><span className="eyebrow-dot" aria-hidden="true" />{c.eyebrow}</p>
          <h2 className="h2 h2--light" id="claimsTitle">{c.titleA}<br />{c.titleB}<span className="amber">.</span></h2>
          <p className="claims-lead">{c.lead}</p>
          <ul className="claims-points">
            {c.points.map((point) => (
              <li key={point}><span className="check-dot" aria-hidden="true"><svg className="icon"><use href="#i-check" /></svg></span>{point}</li>
            ))}
          </ul>
          <div className="claims-actions">
            <a className="btn btn--amber" href="tel:+18888001475">{c.call} <span className="btn-round btn-round--dark" aria-hidden="true"><svg className="icon"><use href="#i-phone" /></svg></span></a>
            <a className="btn btn--glass" href="#quote">{c.talk}</a>
          </div>
        </div>

        <div className="claim-card" data-reveal="" aria-label={c.cardAria}>
          <div className="claim-card-top">
            <span className="claim-status"><span className="trust-dot" aria-hidden="true" />{c.status}</span>
            <span className="claim-id">{c.id}</span>
          </div>
          <div className="claim-hero">
            <div className="claim-badge" aria-hidden="true"><svg className="icon"><use href="#i-shield" /></svg></div>
            <div>
              <p className="claim-kicker">{c.kicker}</p>
              <p className="claim-days">{c.days}</p>
            </div>
          </div>
          <dl className="claim-details">
            <div><dt>{c.details.typeLabel}</dt><dd>{c.details.typeValue}</dd></div>
            <div><dt>{c.details.amountLabel}</dt><dd>{c.details.amountValue}</dd></div>
            <div><dt>{c.details.agentLabel}</dt><dd>{c.details.agentValue}</dd></div>
          </dl>
          <div className="claim-progress" role="img" aria-label={c.progressAria}>
            {c.progress.map((step) => <span key={step} className="is-done"><i />{step}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
