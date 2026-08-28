import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../utils/translations.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('bis_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const changeLanguage = (lang) => {
    setLanguage(lang);
    try {
      localStorage.setItem('bis_lang', lang);
    } catch (e) {
      console.warn('Could not save language choice:', e);
    }
  };

  /**
   * Translate helper supporting nested keys (e.g. t('nav.standards'))
   */
  const t = (keyPath, fallback = '') => {
    const keys = keyPath.split('.');
    let current = translations[language] || translations.en;
    for (const key of keys) {
      if (current && current[key] !== undefined) {
        current = current[key];
      } else {
        // Fallback to English
        let fallbackCurrent = translations.en;
        for (const fbKey of keys) {
          if (fallbackCurrent && fallbackCurrent[fbKey] !== undefined) {
            fallbackCurrent = fallbackCurrent[fbKey];
          } else {
            return fallback || keyPath;
          }
        }
        return fallbackCurrent;
      }
    }
    return current;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t, isHindi: language === 'hi' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
