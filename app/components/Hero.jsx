'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMenu } from './MenuProvider';
import { useStore } from './StoreProvider';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '../i18n/LanguageProvider';
import { formatMessage } from '../i18n/dictionary';

const ROTATE_MS = 6000;

const SCENES = [
  { id: 'home', icon: 'i-home', img: '/assets/scene-home.jpg', price: 89 },
  { id: 'auto', icon: 'i-car', img: '/assets/scene-auto.jpg', price: 74 },
  { id: 'boat', icon: 'i-boat', img: '/assets/scene-boat.jpg', price: 42 },
  { id: 'life', icon: 'i-heart', img: '/assets/scene-life.jpg', price: 31 },
];

const NOTCH_PATH = 'M0 0H280C264 1.5 253 8 246 22L238 46C232 63 222 78 204 78H76C58 78 48 63 42 46L34 22C27 8 16 1.5 0 0Z';

export default function Hero() {
  const { open, openMenu } = useMenu();
  const { ensurePlan } = useStore();
  const { copy } = useLanguage();
  const h = copy.hero;
  const firstWord = h.scenes[SCENES[0].id].word;

  const [activeIndex, setActiveIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [word, setWord] = useState(firstWord);
  const [phase, setPhase] = useState('');

  const heroRef = useRef(null);
  const tabRefs = useRef([]);
  const wordRef = useRef(firstWord);
  const phaseTimer = useRef(null);
  const swapSeq = useRef(0);

  /* Reduced-motion preference */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  /* Pause rotation while the tab is hidden */
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  /* Pause rotation while the hero is scrolled out of view */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => setHeroVisible(entry.isIntersecting));
    }, { threshold: 0.15 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  /* Animated headline word: fade out, swap, fade back in. Also runs when the language changes. */
  useEffect(() => {
    const next = copy.hero.scenes[SCENES[activeIndex].id].word;
    if (next === wordRef.current) return undefined;

    const seq = swapSeq.current + 1;
    swapSeq.current = seq;
    clearTimeout(phaseTimer.current);

    const commit = () => {
      wordRef.current = next;
      setWord(next);
    };

    if (reduceMotion) {
      commit();
      setPhase('');
      return undefined;
    }

    setPhase('is-leaving');
    phaseTimer.current = setTimeout(() => {
      if (seq !== swapSeq.current) return;
      commit();
      setPhase('is-entering');
      // Two frames so the "entering" start state paints before transitioning back to rest.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (seq === swapSeq.current) setPhase('');
        });
      });
    }, 270);

    return () => clearTimeout(phaseTimer.current);
  }, [activeIndex, reduceMotion, copy]);

  const paused = hoverPaused || focusPaused || tabHidden || !heroVisible || reduceMotion;

  /* Auto-advance; any pause or manual pick restarts the countdown */
  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => setActiveIndex((index) => (index + 1) % SCENES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [paused, cycleKey]);

  const selectScene = useCallback((index) => {
    setActiveIndex(index);
    setCycleKey((key) => key + 1);
  }, []);

  const onTabKeyDown = (event, index) => {
    const count = SCENES.length;
    let target = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % count;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index - 1 + count) % count;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = count - 1;
    if (target === null) return;

    event.preventDefault();
    tabRefs.current[target]?.focus();
    selectScene(target);
  };

  const onPointerEnter = (event) => {
    if (event.pointerType !== 'mouse') return;
    setHoverPaused(true);
  };

  const onPointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return;
    setHoverPaused(false);
  };

  /* Only keyboard focus pauses rotation; a mouse click leaves focus on the
     button too, which must not stop the reel for good. */
  const onFocusIn = (event) => {
    setFocusPaused(event.target.matches(':focus-visible'));
  };

  const onFocusOut = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setFocusPaused(false);
  };

  return (
    <header className="hero" id="top" ref={heroRef}>
      <div className="ambient" aria-hidden="true">
        {SCENES.map((scene, index) => (
          <img
            key={scene.id}
            className={`ambient-img${index === activeIndex ? ' is-active' : ''}`}
            data-scene-layer={scene.id}
            src={scene.img}
            alt=""
          />
        ))}
      </div>

      <div className="hero-frame">
        <div className="scene-layers" aria-hidden="true">
          {SCENES.map((scene, index) => (
            <div
              key={scene.id}
              className={`scene scene--${scene.id}${index === activeIndex ? ' is-active' : ''}`}
              data-scene-layer={scene.id}
            >
              <img src={scene.img} alt="" />
            </div>
          ))}
        </div>
        <div className="scene-shade" aria-hidden="true" />

        <div className="notch">
          <svg className="notch-shape" viewBox="0 0 280 78" preserveAspectRatio="none" aria-hidden="true"><path d={NOTCH_PATH} /></svg>
          <a className="brand" href="#top" aria-label={copy.common.brandAria}>
            <svg className="icon" aria-hidden="true"><use href="#i-shield" /></svg><span>NavSav</span>
          </a>
        </div>

        <nav className="topbar" aria-label={h.navAria}>
          <ul className="nav-pills">
            <li><a href="#coverage">{h.navInsurance}</a></li>
            <li><a href="#agents">{h.navAgents}</a></li>
            <li><a href="#claims">{h.navClaims}</a></li>
            <li><a href="#about">{h.navAbout}</a></li>
          </ul>
          <div className="nav-actions">
            <LanguageToggle />
            <a className="nav-phone" href="tel:+18888001475">
              <svg className="icon" aria-hidden="true"><use href="#i-phone" /></svg><span>{copy.common.phone}</span>
            </a>
            <a className="nav-quote" href="#quote">
              <span>{copy.common.getQuote}</span>
              <span className="round-arrow" aria-hidden="true"><svg className="icon"><use href="#i-arrow-up-right" /></svg></span>
            </a>
            <button className="menu-btn" id="menuOpen" type="button" aria-label={copy.common.openMenu} aria-expanded={open} aria-controls="menuOverlay" onClick={openMenu}>
              <svg className="icon" aria-hidden="true"><use href="#i-menu" /></svg>
            </button>
          </div>
        </nav>

        <div className="hero-copy">
          <h1>
            {h.titleBefore}<br />
            <span className={`word-swap${phase ? ` ${phase}` : ''}`} id="wordSwap">
              <span id="heroWord">{word}</span><span className="word-dot" aria-hidden="true">.</span>
            </span>
          </h1>
          <p className="hero-sub">{h.subA}<br className="sub-break" /> {h.subB}</p>
        </div>

        <div className="hero-bottom">
          <div className="proof">
            <p className="proof-num">{h.proofNum}</p>
            <p className="proof-text">{h.proofA}<br />{h.proofB}</p>
            <ul className="avatars" aria-label={h.avatarsAria}>
              <li><img src="/assets/person-maya.jpg" alt="" width="640" height="760" /></li>
              <li><img src="/assets/person-daniel.jpg" alt="" width="640" height="760" /></li>
              <li><img src="/assets/person-sofia.jpg" alt="" width="640" height="760" /></li>
            </ul>
          </div>

          <div
            className="policy-area"
            id="policyArea"
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            onFocus={onFocusIn}
            onBlur={onFocusOut}
          >
            <div className="policy-rail" role="group" aria-label={h.policyGroupAria}>
              {SCENES.map((scene, index) => {
                const active = index === activeIndex;
                const s = h.scenes[scene.id];
                return (
                  <div key={scene.id} className={`policy-item${active ? ' is-active' : ''}`} data-scene={scene.id}>
                    <div className="policy-bg" aria-hidden="true"><img src={scene.img} alt="" /></div>
                    <button
                      className="policy-tab"
                      type="button"
                      aria-pressed={active}
                      aria-label={formatMessage(h.showCoverage, { label: s.label })}
                      ref={(el) => { tabRefs.current[index] = el; }}
                      onClick={() => { if (!active) selectScene(index); }}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                    >
                      <span className="policy-compact"><svg className="icon" aria-hidden="true"><use href={`#${scene.icon}`} /></svg><span>{s.label}</span></span>
                      <span className="policy-detail">
                        <span className="policy-thumb" aria-hidden="true"><img src={scene.img} alt="" /></span>
                        <span className="policy-copy">
                          <span className="policy-name"><svg className="icon" aria-hidden="true"><use href={`#${scene.icon}`} /></svg>{s.label}</span>
                          <span className="policy-match">{s.match}</span>
                          <span className="policy-price"><strong>${scene.price}</strong><span>{copy.common.perMonth}</span></span>
                        </span>
                      </span>
                    </button>
                    <a className="policy-go" href="#bundle" aria-label={formatMessage(h.exploreBundle, { label: s.label })} onClick={() => ensurePlan(scene.id)}>
                      <svg className="icon" aria-hidden="true"><use href="#i-arrow-right" /></svg>
                    </a>
                    <span className="policy-pin" aria-hidden="true"><span className="pin-dot" /><strong>{s.pinTitle}</strong><span>{s.pinSub}</span></span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
