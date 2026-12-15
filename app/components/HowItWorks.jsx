'use client';

import { useLanguage } from '../i18n/LanguageProvider';

const STEP_ICONS = ['i-chat', 'i-shield', 'i-check'];

export default function HowItWorks() {
  const { copy } = useLanguage();
  const t = copy.how;

  return (
    <section className="section how" id="how-it-works" aria-labelledby="howTitle">
      <div className="container">
        <div className="split-head" data-reveal="">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />{t.eyebrow}</p>
            <h2 className="h2" id="howTitle">{t.title}<span className="amber">.</span></h2>
          </div>
          <div className="split-head-side">
            <p className="lead">{t.lead}</p>
            <a className="text-link" href="#quote">{t.link} <svg className="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
          </div>
        </div>

        <ol className="steps">
          {t.steps.map((step, index) => (
            <li key={step.num} className="step" data-reveal="">
              <div className="step-top"><span className="step-num">{step.num}</span><span className="step-icon" aria-hidden="true"><svg className="icon"><use href={`#${STEP_ICONS[index]}`} /></svg></span></div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
