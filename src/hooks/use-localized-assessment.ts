import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useLanguage } from '@/components/language-provider';
import { useOnline } from './use-crop-state';
import { translateCropAssessment } from '@/lib/crop-analysis.functions';
import { visionOutputSchema } from '@/lib/analysis-schema';
import { getLocalizedAssessment, saveAssessmentTranslation, type CropRecord } from '@/lib/records';
import type { AnalysisResponse } from '@/lib/ai-analysis';
import { IS_GITHUB_PAGES } from '@/lib/pages-config';
import { remoteTranslate } from '@/lib/remote-ai';

export function useLocalizedAssessment(record: CropRecord | undefined, update: Dispatch<SetStateAction<CropRecord | undefined>>) {
  const { language } = useLanguage();
  const online = useOnline();
  const translateAssessment = useServerFn(translateCropAssessment);
  const requests = useRef(new Map<string, Promise<AnalysisResponse>>());
  const [pendingKey, setPendingKey] = useState('');
  const [errorKey, setErrorKey] = useState('');
  const [attempt, setAttempt] = useState(0);
  const key = `${record?.id ?? ''}:${language}`;
  const localized = getLocalizedAssessment(record, language);
  useEffect(() => {
    if (!record?.ai || localized || !online) return;
    let active = true;
    const source = record.ai;
    setPendingKey(key);
    setErrorKey('');
    let request = requests.current.get(key);
    if (!request) {
      // Legacy results lack optional modern fields; preserve their exact existing content.
      const input = visionOutputSchema.safeParse({
        issue: source.issue, assessment: source.assessment ?? 'uncertain',
        visualObservations: source.visualObservations ?? [], observedSymptoms: source.observedSymptoms,
        uncertainty: source.uncertainty ?? '', prevention: source.prevention,
        nextSteps: source.nextSteps ?? [], expertAdvice: source.expertAdvice,
      });
      request = input.success ? (IS_GITHUB_PAGES ? remoteTranslate({ language, source: input.data }) : translateAssessment({ data: { language, source: input.data } })).catch((): AnalysisResponse => ({ status: 'error', message: 'The saved report could not be translated. The original findings are unchanged.' })) : Promise.resolve({ status: 'error', message: 'The saved report could not be translated. The original findings are unchanged.' });
      requests.current.set(key, request);
    }
    void request.then((response) => {
      if (!active) return;
      setPendingKey('');
      if (response.status !== 'done') { setErrorKey(key); return; }
      const saved = saveAssessmentTranslation(record.id, language, response.result);
      // If storage is unavailable, display the real translation for this visit only.
      update(saved ?? { ...record, aiTranslations: { ...record.aiTranslations, [language]: response.result } });
    });
    return () => { active = false; };
  }, [record, localized, language, key, online, attempt, translateAssessment, update]);
  return {
    ai: localized ?? record?.ai,
    translating: pendingKey === key && !localized && online,
    translationError: errorKey === key && !localized,
    originalLanguage: Boolean(record?.ai && !localized),
    retryTranslation: () => { requests.current.delete(key); setAttempt((value) => value + 1); },
  };
}
