/* NavSav landing page — interactions
   No dependencies, no build step. */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------
     Scroll reveal (run first so content is never left hidden)
     --------------------------------------------------------- */
  const revealEls = $$('[data-reveal]');

  function revealAll() {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealAll();
  }

  /* ---------------------------------------------------------
     Hero scene switcher
     home -> drive -> weekends -> family
     --------------------------------------------------------- */
  const ROTATE_MS = 6000;
  const sceneData = [
    { id: 'home', word: 'home' },
    { id: 'auto', word: 'drive' },
    { id: 'boat', word: 'weekends' },
    { id: 'life', word: 'family' }
  ];
  const hero = $('.hero');
  const scenes = $$('.scene');
  const ambientLayers = $$('.ambient-img');
  const policyItems = $$('.policy-item');
  const policyArea = $('#policyArea');
  const wordSwap = $('#wordSwap');
  const heroWord = $('#heroWord');

  let activeIndex = 0;
  let autoTimer = null;
  let swapTimer = null;
  let hoverPaused = false;
  let focusPaused = false;
  let heroVisible = true;

  const autoIsPaused = () => hoverPaused || focusPaused || document.hidden || !heroVisible || reduceMotion.matches;

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAuto() {
    stopAuto();
    if (autoIsPaused()) return;
    autoTimer = setInterval(nextScene, ROTATE_MS);
  }

  function syncAuto() {
    if (autoIsPaused()) stopAuto();
    else startAuto();
  }

  function applyScene(index, animate = true) {
    const data = sceneData[index];

    scenes.forEach((scene) => scene.classList.toggle('is-active', scene.dataset.sceneLayer === data.id));
    ambientLayers.forEach((layer) => layer.classList.toggle('is-active', layer.dataset.sceneLayer === data.id));

    policyItems.forEach((item, i) => {
      const isActive = i === index;
      item.classList.toggle('is-active', isActive);
      $('.policy-tab', item).setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (heroWord.textContent !== data.word) {
      clearTimeout(swapTimer);
      if (!animate || reduceMotion.matches) {
        heroWord.textContent = data.word;
      } else {
        wordSwap.classList.remove('is-entering');
        wordSwap.classList.add('is-leaving');
        swapTimer = setTimeout(() => {
          heroWord.textContent = data.word;
          wordSwap.classList.remove('is-leaving');
          wordSwap.classList.add('is-entering');
          void heroWord.offsetWidth;
          wordSwap.classList.remove('is-entering');
        }, 270);
      }
    }

    activeIndex = index;
  }

  function nextScene() {
    applyScene((activeIndex + 1) % sceneData.length);
  }

  policyItems.forEach((item, index) => {
    const tab = $('.policy-tab', item);

    tab.addEventListener('click', () => {
      if (index === activeIndex) return;
      applyScene(index);
      startAuto();
    });

    tab.addEventListener('keydown', (event) => {
      let target = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % policyItems.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index - 1 + policyItems.length) % policyItems.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = policyItems.length - 1;
      if (target === null) return;

      event.preventDefault();
      $('.policy-tab', policyItems[target]).focus();
      applyScene(target);
      startAuto();
    });
  });

  policyArea.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hoverPaused = true;
    syncAuto();
  });

  policyArea.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    hoverPaused = false;
    syncAuto();
  });

  /* Only keyboard focus pauses rotation; a mouse click leaves focus on the
     button too, which must not stop the reel for good. */
  policyArea.addEventListener('focusin', (event) => {
    focusPaused = event.target.matches(':focus-visible');
    syncAuto();
  });

  policyArea.addEventListener('focusout', (event) => {
    if (policyArea.contains(event.relatedTarget)) return;
    focusPaused = false;
    syncAuto();
  });

  document.addEventListener('visibilitychange', syncAuto);

  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        heroVisible = entry.isIntersecting;
        syncAuto();
      });
    }, { threshold: 0.15 }).observe(hero);
  }

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) applyScene(activeIndex, false);
      syncAuto();
    });
  }

  startAuto();

  /* ---------------------------------------------------------
     Bundle builder
     All eight selected = 15% off. Otherwise pay the base total.
     --------------------------------------------------------- */
  const planNodes = $$('.plan-node');
  const priceNow = $('#priceNow');
  const priceWas = $('#priceWas');
  const savePill = $('#savePill');
  const savingsMeta = $('#savingsMeta');
  const bundleTitle = $('#bundleTitle');
  const bundleNote = $('#bundleNote');
  const bundleStatus = $('#bundleStatus');
  const resetBundle = $('#resetBundle');

  const money = (value) => `$${value}`;

  function updateBundle(announce = true) {
    const selected = planNodes.filter((node) => node.classList.contains('is-selected'));
    const count = selected.length;
    const base = selected.reduce((sum, node) => sum + Number(node.dataset.price), 0);
    const allSelected = count === planNodes.length;
    const total = allSelected ? Math.round(base * 0.85) : base;
    const savings = base - total;

    priceNow.textContent = String(total);
    priceWas.textContent = money(base);
    priceWas.classList.toggle('is-hidden', !allSelected);
    savePill.classList.toggle('is-muted', !allSelected);

    if (allSelected) {
      bundleTitle.textContent = 'Bundle all eight and pay less.';
      bundleNote.textContent = 'One monthly bill. One licensed agent. Zero guesswork.';
      savePill.textContent = `Save ${money(savings)}/mo`;
      savingsMeta.textContent = `${count} policies, one bundle, 15% off`;
    } else if (count === 0) {
      bundleTitle.textContent = 'Build your own bundle.';
      bundleNote.textContent = 'Pick the policies that fit your life. Add all eight to unlock 15% off.';
      savePill.textContent = 'No policies selected';
      savingsMeta.textContent = 'Choose at least one policy to see your price';
    } else {
      bundleTitle.textContent = 'Your coverage, your way.';
      bundleNote.textContent = 'Add all eight policies to unlock the bundle discount.';
      savePill.textContent = `Add ${planNodes.length - count} more to save 15%`;
      savingsMeta.textContent = `${count} ${count === 1 ? 'policy' : 'policies'} · ${money(total)}/mo`;
    }

    if (announce) {
      bundleStatus.textContent = count === 0
        ? 'No policies selected.'
        : `${count} ${count === 1 ? 'policy' : 'policies'} selected. ${money(total)} per month${allSelected ? ' with the bundle discount.' : '.'}`;
    }
  }

  planNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const selected = node.classList.toggle('is-selected');
      node.setAttribute('aria-pressed', selected ? 'true' : 'false');
      updateBundle();
    });
  });

  resetBundle.addEventListener('click', () => {
    planNodes.forEach((node) => {
      node.classList.add('is-selected');
      node.setAttribute('aria-pressed', 'true');
    });
    updateBundle();
  });

  updateBundle(false);

  /* ---------------------------------------------------------
     Quote form (client-side demo only)
     --------------------------------------------------------- */
  const quoteForm = $('#quoteForm');
  const fullName = $('#fullName');
  const email = $('#email');
  const zip = $('#zip');
  const agentSelect = $('#agent');
  const coverageInputs = $$('input[name="coverage"]', quoteForm);
  const formSuccess = $('#formSuccess');
  const successTitle = $('#successTitle');
  const successText = $('#successText');
  const successSummary = $('#successSummary');
  const newQuote = $('#newQuote');
  const errorEls = {
    fullName: $('#fullNameError'),
    email: $('#emailError'),
    zip: $('#zipError'),
    coverage: $('#coverageError')
  };
  const errorInputs = {
    fullName,
    email,
    zip
  };
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const zipPattern = /^\d{5}$/;

  function setError(key, message) {
    const errorEl = errorEls[key];
    if (errorEl) errorEl.textContent = message || '';
    if (key === 'coverage') {
      coverageInputs.forEach((input) => {
        if (message) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      });
      return;
    }
    const input = errorInputs[key];
    if (!input) return;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validateQuote() {
    const invalid = [];
    const nameValue = fullName.value.trim();
    const emailValue = email.value.trim();
    const zipValue = zip.value.trim();

    if (nameValue.length < 2) {
      setError('fullName', 'Please enter your full name.');
      invalid.push(fullName);
    } else {
      setError('fullName', '');
    }

    if (!emailPattern.test(emailValue)) {
      setError('email', 'Enter a valid email address, like jordan@example.com.');
      invalid.push(email);
    } else {
      setError('email', '');
    }

    if (!zipPattern.test(zipValue)) {
      setError('zip', 'Enter a 5-digit ZIP code.');
      invalid.push(zip);
    } else {
      setError('zip', '');
    }

    if (!coverageInputs.some((input) => input.checked)) {
      setError('coverage', 'Choose at least one type of coverage.');
      invalid.push(coverageInputs[0]);
    } else {
      setError('coverage', '');
    }

    return invalid;
  }

  fullName.addEventListener('input', () => {
    if (fullName.getAttribute('aria-invalid') === 'true' && fullName.value.trim().length >= 2) setError('fullName', '');
  });

  email.addEventListener('input', () => {
    if (email.getAttribute('aria-invalid') === 'true' && emailPattern.test(email.value.trim())) setError('email', '');
  });

  zip.addEventListener('input', () => {
    zip.value = zip.value.replace(/\D/g, '').slice(0, 5);
    if (zip.getAttribute('aria-invalid') === 'true' && zipPattern.test(zip.value)) setError('zip', '');
  });

  coverageInputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (coverageInputs.some((item) => item.checked)) setError('coverage', '');
    });
  });

  function showQuoteForm() {
    formSuccess.hidden = true;
    quoteForm.hidden = false;
  }

  /* Prefill the quote chips from the bundle the visitor built. */
  function syncCoverageFromBundle() {
    const selected = new Set(planNodes.filter((node) => node.classList.contains('is-selected')).map((node) => node.dataset.plan));
    const mapped = ['home', 'auto', 'boat', 'life', 'business'].filter((key) => selected.has(key));
    const hasOther = ['motorcycle', 'flood', 'umbrella'].some((key) => selected.has(key));

    coverageInputs.forEach((input) => {
      if (input.value === 'Other') input.checked = hasOther;
      else input.checked = mapped.includes(input.value.toLowerCase());
    });

    if (coverageInputs.some((input) => input.checked)) setError('coverage', '');
  }

  $('.summary-actions .btn--dark').addEventListener('click', () => {
    showQuoteForm();
    syncCoverageFromBundle();
  });

  $$('.policy-go').forEach((link) => {
    link.addEventListener('click', () => {
      const plan = link.closest('.policy-item').dataset.scene;
      const node = planNodes.find((item) => item.dataset.plan === plan);
      if (node && !node.classList.contains('is-selected')) {
        node.classList.add('is-selected');
        node.setAttribute('aria-pressed', 'true');
        updateBundle();
      }
    });
  });

  $$('[data-agent]').forEach((link) => {
    link.addEventListener('click', () => {
      showQuoteForm();
      agentSelect.value = link.dataset.agent;
    });
  });

  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = validateQuote();
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const nameValue = fullName.value.trim();
    const firstName = nameValue.split(/\s+/)[0];
    const chosenCoverage = coverageInputs.filter((input) => input.checked).map((input) => input.value);
    const chosenAgent = agentSelect.value;

    successTitle.textContent = `You’re all set, ${firstName}.`;
    successText.textContent = chosenAgent
      ? `${chosenAgent} will reach out within one business day with your personalized options. This demo does not send or store your details.`
      : 'A licensed agent will reach out within one business day with your personalized options. This demo does not send or store your details.';

    successSummary.replaceChildren();
    const addRow = (label, value) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      row.append(dt, dd);
      successSummary.append(row);
    };
    addRow('Name', nameValue);
    addRow('Email', email.value.trim());
    addRow('ZIP code', zip.value.trim());
    addRow('Coverage', chosenCoverage.join(', '));
    addRow('Preferred agent', chosenAgent || 'No preference');

    quoteForm.hidden = true;
    formSuccess.hidden = false;
    formSuccess.focus();
  });

  newQuote.addEventListener('click', () => {
    quoteForm.reset();
    ['fullName', 'email', 'zip', 'coverage'].forEach((key) => setError(key, ''));
    showQuoteForm();
    fullName.focus();
  });

  /* ---------------------------------------------------------
     Menu overlay
     --------------------------------------------------------- */
  const menuOpen = $('#menuOpen');
  const menuOverlay = $('#menuOverlay');
  const menuClose = $('#menuClose');
  let lastFocused = null;

  const menuFocusable = () => $$('a[href], button:not([disabled])', menuOverlay).filter((el) => el.getClientRects().length > 0);

  function onMenuKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = menuFocusable();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && (document.activeElement === first || !menuOverlay.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !menuOverlay.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  }

  function openMenu() {
    lastFocused = document.activeElement;
    menuOverlay.hidden = false;
    document.body.classList.add('menu-open');
    menuOpen.setAttribute('aria-expanded', 'true');
    document.addEventListener('keydown', onMenuKeydown);
    menuClose.focus();
  }

  function closeMenu(returnFocus = true) {
    if (menuOverlay.hidden) return;
    menuOverlay.hidden = true;
    document.body.classList.remove('menu-open');
    menuOpen.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onMenuKeydown);
    if (returnFocus && lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  menuOpen.addEventListener('click', openMenu);
  menuClose.addEventListener('click', () => closeMenu());
  $$('a[href]', menuOverlay).forEach((link) => link.addEventListener('click', () => closeMenu(false)));

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) revealAll();
    });
  }
})();
