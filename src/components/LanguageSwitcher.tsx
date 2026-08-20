import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n';
import './LanguageSwitcher.css';

const LABEL: Record<SupportedLanguage, string> = {
  pt: 'PT',
  en: 'EN',
  es: 'ES',
  fr: 'FR',
};

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage ?? 'pt') as SupportedLanguage;

  useEffect(() => {
    document.documentElement.lang = current;
  }, [current]);

  return (
    <div className={`lang-switcher ${className ?? ''}`} role="group" aria-label="Idioma / Language">
      {SUPPORTED_LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          className={lng === current ? 'active' : ''}
          onClick={() => i18n.changeLanguage(lng)}
          aria-pressed={lng === current}
        >
          {LABEL[lng]}
        </button>
      ))}
    </div>
  );
}
