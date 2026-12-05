import { DEFAULT_LANGUAGE, type Language } from './language';
const pages: Record<string, Record<Language, { title: string; description: string }>> = {
  '/': {
    hi: { title: 'किसानमित्र AI — स्मार्ट खेती, स्वस्थ फसल', description: 'बिहार के किसानों के लिए फसल की फोटो जाँच, बिना इंटरनेट लक्षणों की सूची और फोन में सहेजी गई पिछली जाँच।' },
    en: { title: 'KisanMitra AI — Smarter Farming, Healthier Crops', description: 'Crop photo assessments, offline symptom checklists and device-local crop records for Bihar farmers.' },
    mai: { title: 'किसानमित्र AI — स्मार्ट खेती, स्वस्थ फसल', description: 'बिहारक किसान लेल फसलक फोटो जाँच, बिना इंटरनेट लक्षणक सूची आ फोन मे सहेजल पिछली जाँच।' },
  },
  '/analyze': {
    hi: { title: 'फसल की जाँच करें | किसानमित्र AI', description: 'अपनी फसल चुनें, फोटो जोड़ें और दिखने वाले लक्षण बताएँ। लक्षणों की सूची बिना इंटरनेट भी चलती है।' },
    en: { title: 'Analyze Your Crop | KisanMitra AI', description: 'Choose your crop, add a photo and record symptoms with a checklist that works offline.' },
    mai: { title: 'फसलक जाँच करू | किसानमित्र AI', description: 'अपन फसल चुनू, फोटो जोड़ू आ देखाइत लक्षण बताउ। लक्षणक सूची बिना इंटरनेट सेहो चलैत अछि।' },
  },
  '/dashboard': {
    hi: { title: 'आपका किसान डैशबोर्ड | किसानमित्र AI', description: 'अपने फोन में सहेजी गई फसल की पिछली जाँच और लक्षणों की जानकारी देखें।' },
    en: { title: 'Your Farm Dashboard | KisanMitra AI', description: 'Review crop observations and saved assessments stored locally on your device.' },
    mai: { title: 'अहाँक किसान डैशबोर्ड | किसानमित्र AI', description: 'अपन फोन मे सहेजल फसलक पिछली जाँच आ लक्षणक जानकारी देखू।' },
  },
  '/about': {
    hi: { title: 'हमारे बारे में | किसानमित्र AI', description: 'बिहार के किसानों के लिए आसान और ईमानदार फसल की देखभाल के सुझाव।' },
    en: { title: 'For Bihar’s Farmers | About KisanMitra AI', description: 'Practical, lightweight and honest crop-health support for Bihar farmers.' },
    mai: { title: 'हमरा बारे मे | किसानमित्र AI', description: 'बिहारक किसान लेल सहज आ ईमानदार फसलक देखभालक सुझाव।' },
  },
  '/result': {
    hi: { title: 'फसल की जाँच के नतीजे | किसानमित्र AI', description: 'फसल के सहेजे हुए लक्षण, बचाव के शुरुआती सुझाव और विशेषज्ञ की मदद कब लें।' },
    en: { title: 'Crop Check Results | KisanMitra AI', description: 'Review saved crop symptoms, preliminary preventive guidance and when to seek expert help.' },
    mai: { title: 'फसलक जाँचक नतीजा | किसानमित्र AI', description: 'फसलक सहेजल लक्षण, बचावक शुरुआती सुझाव आ विशेषज्ञक मदद कखन लिअ।' },
  },
};
export function pageMeta(path: string, language: Language = DEFAULT_LANGUAGE) {
  const page = pages[path.startsWith('/result/') ? '/result' : path] ?? pages['/'];
  const selected = page?.[language];
  if (!selected) return [];
  return [
    { title: selected.title }, { name: 'description', content: selected.description },
    { property: 'og:title', content: selected.title }, { property: 'og:description', content: selected.description },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ];
}
