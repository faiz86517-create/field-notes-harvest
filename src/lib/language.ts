import { translations } from './translations';

export const LANGUAGES = ['hi', 'en', 'mai'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'hi';
export const LANGUAGE_KEY = 'kisanmitra.language';
export const LANGUAGE_NAMES: Record<Language, string> = { hi: 'हिंदी', en: 'English', mai: 'मैथिली' };
export const DATE_LOCALES: Record<Language, string> = { hi: 'hi-IN', en: 'en-IN', mai: 'hi-IN' };
export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value);
}
export function readLanguage(): Language {
  try { const saved = localStorage.getItem(LANGUAGE_KEY); return isLanguage(saved) ? saved : DEFAULT_LANGUAGE; }
  catch { return DEFAULT_LANGUAGE; }
}
export function writeLanguage(language: Language) { localStorage.setItem(LANGUAGE_KEY, language); }
export function translate(language: Language, key: string, values: Record<string, string | number> = {}): string {
  const text = language === 'en' ? key : translations[key]?.[language] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
export function aiLanguageInstruction(language: Language): string {
  const instructions: Record<Language, string> = {
    hi: 'Write every user-facing JSON string in simple, everyday Hindi (हिंदी), using Devanagari. Address farmers respectfully. Avoid technical jargon; explain scientific disease names in Hindi when useful.',
    en: 'Write every user-facing JSON string in clear, farmer-friendly English. Explain scientific disease names in everyday language when useful.',
    mai: 'Write every user-facing JSON string in natural Maithili (मैथिली), using Devanagari, not Hindi. Use respectful everyday Maithili such as अहाँ, अछि, करू, पात and गाछ. Explain scientific disease names in Maithili when useful.',
  };
  return instructions[language];
}
