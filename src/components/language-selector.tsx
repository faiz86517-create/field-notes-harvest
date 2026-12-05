import { Languages } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from './language-provider';
import { isLanguage, LANGUAGES, LANGUAGE_NAMES } from '@/lib/language';

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();
  return <Select value={language} onValueChange={(value) => { if (isLanguage(value)) setLanguage(value); }}>
    <SelectTrigger aria-label={t('Language')} className="language-selector"><Languages aria-hidden size={17} /><SelectValue /></SelectTrigger>
    <SelectContent>{LANGUAGES.map((value) => <SelectItem key={value} value={value}>{LANGUAGE_NAMES[value]}</SelectItem>)}</SelectContent>
  </Select>;
}
