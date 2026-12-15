'use client';

import { useEffect, useRef, useState } from 'react';
import { useStore } from './StoreProvider';
import { useLanguage } from '../i18n/LanguageProvider';
import { formatMessage } from '../i18n/dictionary';

const COVERAGE_VALUES = ['Home', 'Auto', 'Boat', 'Life', 'Business', 'Other'];
const BUNDLE_TO_CHIP = {
  home: 'Home', auto: 'Auto', boat: 'Boat', life: 'Life', business: 'Business',
  motorcycle: 'Other', flood: 'Other', umbrella: 'Other',
};
const AGENT_OPTIONS = [
  ['Maya Reyes', 'Maya Reyes · Austin'],
  ['Daniel Brooks', 'Daniel Brooks · Dallas'],
  ['Sofia Bennett', 'Sofia Bennett · Houston'],
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ZIP_RE = /^\d{5}$/;
const EMPTY_VALUES = { fullName: '', email: '', zip: '', agent: '' };

export default function QuoteForm() {
  const { selected, quoteIntent } = useStore();
  const { copy } = useLanguage();
  const q = copy.quote;
  const [values, setValues] = useState(EMPTY_VALUES);
  const [coverage, setCoverage] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const zipRef = useRef(null);
  const firstChipRef = useRef(null);
  const successRef = useRef(null);
  const focusNameOnReset = useRef(false);

  /* Requests from other sections: "Get this bundle" and "Ask for <agent>". */
  useEffect(() => {
    if (!quoteIntent) return;
    setSubmitted(null);
    if (quoteIntent.type === 'bundle') {
      const picked = new Set(selected.map((id) => BUNDLE_TO_CHIP[id]).filter(Boolean));
      const next = COVERAGE_VALUES.filter((value) => picked.has(value));
      setCoverage(next);
      if (next.length) setErrors((prev) => (prev.coverage ? { ...prev, coverage: '' } : prev));
    } else if (quoteIntent.type === 'agent') {
      setValues((prev) => ({ ...prev, agent: quoteIntent.agent }));
    }
    // quoteIntent is a fresh object per request, so the current bundle is always read.
  }, [quoteIntent]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  useEffect(() => {
    if (!submitted && focusNameOnReset.current) {
      focusNameOnReset.current = false;
      nameRef.current?.focus();
    }
  }, [submitted]);

  const setField = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));

  const onNameChange = (event) => {
    const { value } = event.target;
    setField('fullName', value);
    if (errors.fullName && value.trim().length >= 2) setErrors((prev) => ({ ...prev, fullName: '' }));
  };

  const onEmailChange = (event) => {
    const { value } = event.target;
    setField('email', value);
    if (errors.email && EMAIL_RE.test(value.trim())) setErrors((prev) => ({ ...prev, email: '' }));
  };

  const onZipChange = (event) => {
    const value = event.target.value.replace(/\D/g, '').slice(0, 5);
    setField('zip', value);
    if (errors.zip && ZIP_RE.test(value)) setErrors((prev) => ({ ...prev, zip: '' }));
  };

  const onCoverageChange = (value, checked) => {
    const next = checked ? [...coverage, value] : coverage.filter((item) => item !== value);
    setCoverage(next);
    if (errors.coverage && next.length) setErrors((prev) => ({ ...prev, coverage: '' }));
  };

  /* Client-side demo only: nothing is sent or stored. */
  const onSubmit = (event) => {
    event.preventDefault();
    const nameValue = values.fullName.trim();
    const emailValue = values.email.trim();
    const zipValue = values.zip.trim();

    // Store flags, not messages, so visible errors re-translate when the language changes.
    const nextErrors = {};
    if (nameValue.length < 2) nextErrors.fullName = true;
    if (!EMAIL_RE.test(emailValue)) nextErrors.email = true;
    if (!ZIP_RE.test(zipValue)) nextErrors.zip = true;
    if (coverage.length === 0) nextErrors.coverage = true;
    setErrors(nextErrors);

    if (nextErrors.fullName) { nameRef.current?.focus(); return; }
    if (nextErrors.email) { emailRef.current?.focus(); return; }
    if (nextErrors.zip) { zipRef.current?.focus(); return; }
    if (nextErrors.coverage) { firstChipRef.current?.focus(); return; }

    setSubmitted({
      name: nameValue,
      email: emailValue,
      zip: zipValue,
      coverage: COVERAGE_VALUES.filter((value) => coverage.includes(value)),
      agent: values.agent,
    });
  };

  const startOver = () => {
    setValues(EMPTY_VALUES);
    setCoverage([]);
    setErrors({});
    focusNameOnReset.current = true;
    setSubmitted(null);
  };

  const firstName = submitted ? submitted.name.split(/\s+/)[0] : '';
  const successTitle = submitted ? formatMessage(q.successTitle, { name: firstName }) : '';
  let successText = '';
  if (submitted) {
    successText = submitted.agent
      ? formatMessage(q.successAgent, { agent: submitted.agent })
      : q.successAny;
  }
  const summaryRows = submitted
    ? [
      [q.summary.name, submitted.name],
      [q.summary.email, submitted.email],
      [q.summary.zip, submitted.zip],
      [q.summary.coverage, submitted.coverage.map((value) => q.coverage[value]).join(', ')],
      [q.summary.agent, submitted.agent || q.noPreference],
    ]
    : [];

  return (
    <section className="section quote" id="quote" aria-labelledby="quoteTitle">
      <div className="container">
        <div className="quote-card" data-reveal="">
          <div className="quote-copy">
            <p className="eyebrow eyebrow--light"><span className="eyebrow-dot" aria-hidden="true" />{q.eyebrow}</p>
            <h2 className="h2 h2--light" id="quoteTitle">{q.title}<span className="amber">.</span></h2>
            <p className="quote-lead">{q.lead}</p>
            <ul className="quote-points">
              {q.points.map((point) => <li key={point}><span className="check-dot" aria-hidden="true"><svg className="icon"><use href="#i-check" /></svg></span>{point}</li>)}
            </ul>
            <div className="quote-contact">
              <a href="tel:+18888001475"><svg className="icon" aria-hidden="true"><use href="#i-phone" /></svg><span><small>{q.callUs}</small>{copy.common.phone}</span></a>
              <a href="mailto:hello@navsav.example"><svg className="icon" aria-hidden="true"><use href="#i-mail" /></svg><span><small>{q.emailUs}</small>hello@navsav.example</span></a>
            </div>
            <p className="quote-hours"><svg className="icon" aria-hidden="true"><use href="#i-clock" /></svg>{q.hours}</p>
          </div>

          <div className="quote-panel">
            <form className="quote-form" id="quoteForm" noValidate hidden={!!submitted} onSubmit={onSubmit}>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="fullName">{q.fullName}</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder={q.namePlaceholder}
                    required
                    aria-describedby="fullNameError"
                    aria-invalid={errors.fullName ? 'true' : undefined}
                    value={values.fullName}
                    onChange={onNameChange}
                    ref={nameRef}
                  />
                  <p className="field-error" id="fullNameError">{errors.fullName ? q.errors.fullName : ''}</p>
                </div>
                <div className="field">
                  <label htmlFor="email">{q.email}</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={q.emailPlaceholder}
                    required
                    aria-describedby="emailError"
                    aria-invalid={errors.email ? 'true' : undefined}
                    value={values.email}
                    onChange={onEmailChange}
                    ref={emailRef}
                  />
                  <p className="field-error" id="emailError">{errors.email ? q.errors.email : ''}</p>
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="zip">{q.zip}</label>
                  <input
                    id="zip"
                    name="zip"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={5}
                    placeholder={q.zipPlaceholder}
                    required
                    aria-describedby="zipError"
                    aria-invalid={errors.zip ? 'true' : undefined}
                    value={values.zip}
                    onChange={onZipChange}
                    ref={zipRef}
                  />
                  <p className="field-error" id="zipError">{errors.zip ? q.errors.zip : ''}</p>
                </div>
                <div className="field">
                  <label htmlFor="agent">{q.agent} <span className="label-optional">{q.agentOptional}</span></label>
                  <select id="agent" name="agent" value={values.agent} onChange={(event) => setField('agent', event.target.value)}>
                    <option value="">{q.noPreference}</option>
                    {AGENT_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>

              <fieldset className="field coverage-field">
                <legend>{q.legend}</legend>
                <div className="chips">
                  {COVERAGE_VALUES.map((value, index) => (
                    <label key={value} className="chip">
                      <input
                        type="checkbox"
                        name="coverage"
                        value={value}
                        checked={coverage.includes(value)}
                        aria-invalid={errors.coverage ? 'true' : undefined}
                        ref={index === 0 ? firstChipRef : undefined}
                        onChange={(event) => onCoverageChange(value, event.target.checked)}
                      />
                      <span>{q.coverage[value]}</span>
                    </label>
                  ))}
                </div>
                <p className="field-error" id="coverageError">{errors.coverage ? q.errors.coverage : ''}</p>
              </fieldset>

              <button className="btn btn--amber btn--wide" type="submit">{q.submit} <span className="btn-round btn-round--dark" aria-hidden="true"><svg className="icon"><use href="#i-arrow-right" /></svg></span></button>
              <p className="form-note">{q.note}</p>
            </form>

            <div className="form-success" id="formSuccess" hidden={!submitted} tabIndex={-1} ref={successRef}>
              <div className="success-icon" aria-hidden="true"><svg className="icon"><use href="#i-check" /></svg></div>
              <h3 id="successTitle">{successTitle}</h3>
              <p id="successText">{successText}</p>
              <dl className="success-summary" id="successSummary">
                {summaryRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
              <button className="btn btn--text" id="newQuote" type="button" onClick={startOver}>{q.startOver}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
