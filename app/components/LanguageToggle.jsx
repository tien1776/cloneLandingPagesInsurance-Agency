'use client';

import { LANGS } from '../i18n/dictionary';
import { useLanguage } from '../i18n/LanguageProvider';

export default function LanguageToggle() {
  const { lang, setLang, copy } = useLanguage();

  return (
    <div className="lang-switch" role="group" aria-label={copy.common.language}>
      {LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          lang={item.code}
          title={item.name}
          aria-pressed={lang === item.code}
          onClick={() => setLang(item.code)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
