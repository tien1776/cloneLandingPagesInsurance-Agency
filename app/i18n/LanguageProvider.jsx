'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANG, dictionary } from './dictionary';

const STORAGE_KEY = 'navsav-lang';
const LanguageContext = createContext(null);

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}

export default function LanguageProvider({ children }) {
  // Start in English so server and client markup match; the saved choice is applied after hydration.
  const [lang, setLangState] = useState(DEFAULT_LANG);

  useEffect(() => {
    let saved = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked (private mode) — keep the default.
    }
    if (saved && dictionary[saved]) setLangState(saved);
  }, []);

  useEffect(() => {
    const copy = dictionary[lang];
    document.documentElement.lang = lang;
    document.title = copy.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy.meta.description);
  }, [lang]);

  const setLang = useCallback((next) => {
    if (!dictionary[next]) return;
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable: the switch still works for this visit.
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang, copy: dictionary[lang] }), [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
