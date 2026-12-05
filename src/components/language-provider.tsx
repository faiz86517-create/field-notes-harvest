import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGE_KEY, readLanguage, translate, writeLanguage, type Language } from '@/lib/language';

type LanguageContextValue = { language: Language; setLanguage: (value: Language) => void; t: (key: string, values?: Record<string, string | number>) => string; storageWarning: boolean };
const LanguageContext = createContext<LanguageContextValue>({ language: DEFAULT_LANGUAGE, setLanguage: () => {}, t: (key, values) => translate(DEFAULT_LANGUAGE, key, values), storageWarning: false });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [storageWarning, setStorageWarning] = useState(false);
  useEffect(() => {
    updateLanguage(readLanguage());
    const sync = (event: StorageEvent) => { if (event.key === LANGUAGE_KEY) updateLanguage(isLanguage(event.newValue) ? event.newValue : DEFAULT_LANGUAGE); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  function setLanguage(value: Language) {
    updateLanguage(value);
    try { writeLanguage(value); setStorageWarning(false); } catch { setStorageWarning(true); }
  }
  return <LanguageContext.Provider value={{ language, setLanguage, storageWarning, t: (key, values) => translate(language, key, values) }}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { return useContext(LanguageContext); }
