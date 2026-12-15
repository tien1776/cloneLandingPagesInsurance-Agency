'use client';

import { PLANS, useStore } from './StoreProvider';
import { useLanguage } from '../i18n/LanguageProvider';
import { formatMessage } from '../i18n/dictionary';

const NOTCH_PATH = 'M0 0H280C264 1.5 253 8 246 22L238 46C232 63 222 78 204 78H76C58 78 48 63 42 46L34 22C27 8 16 1.5 0 0Z';
const money = (value) => `$${value}`;

export default function BundleBuilder() {
  const { selected, togglePlan, resetBundle, requestBundleQuote } = useStore();
  const { copy } = useLanguage();
  const t = copy.bundle;

  const count = selected.length;
  const base = PLANS.reduce((sum, plan) => (selected.includes(plan.id) ? sum + plan.price : sum), 0);
  const allSelected = count === PLANS.length;
  // All eight selected = 15% off. Otherwise pay the base total.
  const total = allSelected ? Math.round(base * 0.85) : base;
  const savings = base - total;

  let title;
  let note;
  let pill;
  let meta;
  if (allSelected) {
    title = t.titleAll;
    note = t.noteAll;
    pill = formatMessage(t.pillSave, { amount: money(savings) });
    meta = formatMessage(t.metaAll, { count });
  } else if (count === 0) {
    title = t.titleNone;
    note = t.noteNone;
    pill = t.pillNone;
    meta = t.metaNone;
  } else {
    title = t.titleSome;
    note = t.noteSome;
    pill = formatMessage(t.pillAddMore, { count: PLANS.length - count });
    meta = formatMessage(count === 1 ? t.metaSomeOne : t.metaSomeMany, { count, total: money(total) });
  }
  const status = count === 0
    ? t.statusNone
    : formatMessage(count === 1 ? t.statusOne : t.statusMany, {
      count,
      total: money(total),
      discount: allSelected ? t.statusDiscount : '',
    });

  return (
    <section className="section coverage" id="coverage" aria-labelledby="coverageTitle">
      <div className="container">
        <div className="section-head section-head--center" data-reveal="">
          <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />{t.eyebrow}</p>
          <h2 className="h2" id="coverageTitle">{t.title}<span className="amber">.</span></h2>
          <p className="lead">{t.lead}</p>
        </div>

        <div className="bundle-shell" id="bundle" data-reveal="">
          <div className="bundle-ambient" aria-hidden="true"><img src="/assets/scene-life.jpg" alt="" /></div>
          <div className="bundle-frame">
            <div className="notch notch--bundle">
              <svg className="notch-shape" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true"><path d={NOTCH_PATH} /></svg>
              <a className="brand" href="#top" aria-label={copy.common.brandAria}>
                <svg className="icon" aria-hidden="true"><use href="#i-shield" /></svg><span>NavSav</span>
              </a>
            </div>

            <div className="bundle-layout">
              <div className="plan-wrap">
                <p className="plan-hint">{t.planHint}</p>
                <div className="plan-canvas" role="group" aria-label={t.canvasAria}>
                  <svg className="plan-lines" viewBox="0 0 520 470" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="260" y1="235" x2="260" y2="46" />
                    <line x1="260" y1="235" x2="449" y2="136" />
                    <line x1="260" y1="235" x2="466" y2="236" />
                    <line x1="260" y1="235" x2="429" y2="336" />
                    <line x1="260" y1="235" x2="260" y2="436" />
                    <line x1="260" y1="235" x2="94" y2="336" />
                    <line x1="260" y1="235" x2="54" y2="236" />
                    <line x1="260" y1="235" x2="74" y2="136" />
                  </svg>
                  <div className="plan-center" aria-hidden="true"><svg className="icon"><use href="#i-shield" /></svg></div>

                  {PLANS.map((plan) => {
                    const isSelected = selected.includes(plan.id);
                    return (
                      <button
                        key={plan.id}
                        className={`plan-node${isSelected ? ' is-selected' : ''}`}
                        type="button"
                        data-plan={plan.id}
                        data-price={plan.price}
                        aria-pressed={isSelected}
                        style={{ '--x': plan.x, '--y': plan.y }}
                        onClick={() => togglePlan(plan.id)}
                      >
                        <svg className="icon" aria-hidden="true"><use href={`#${plan.icon}`} /></svg>
                        <span className="plan-name">{copy.plans[plan.id]}</span>
                        <span className="plan-price">{`$${plan.price}${copy.common.perMonth}`}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bundle-summary">
                <div className="summary-badge" aria-hidden="true"><svg className="icon"><use href="#i-shield" /></svg></div>
                <h3 id="bundleTitle">{title}</h3>
                <p className="summary-note" id="bundleNote">{note}</p>
                <div className="price-block">
                  <span className={`price-was${allSelected ? '' : ' is-hidden'}`} id="priceWas">{money(base)}</span>
                  <p className="price-now"><span className="price-cur">$</span><span id="priceNow">{total}</span><span className="price-per">{copy.common.perMonth}</span></p>
                </div>
                <p className="savings-row">
                  <span className={`save-pill${allSelected ? '' : ' is-muted'}`} id="savePill">{pill}</span>
                  <span className="savings-meta" id="savingsMeta">{meta}</span>
                </p>
                <div className="summary-actions">
                  <a className="btn btn--dark" href="#quote" onClick={requestBundleQuote}>
                    {t.getBundle} <span className="btn-round" aria-hidden="true"><svg className="icon"><use href="#i-arrow-right" /></svg></span>
                  </a>
                  <button className="btn btn--text" id="resetBundle" type="button" onClick={resetBundle}>{t.reset}</button>
                </div>
                <p className="visually-hidden" id="bundleStatus" aria-live="polite">{status}</p>
              </div>
            </div>
          </div>
        </div>
        <p className="fine-print" data-reveal="">{t.finePrint}</p>
      </div>
    </section>
  );
}
