import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_LANGUAGE, LANGUAGE_KEY, LANGUAGES, readLanguage, writeLanguage } from '@/lib/language';
import { visionInputSchema } from '@/lib/analysis-schema';
import { requestAiAnalysis } from '@/lib/ai-analysis';
import { getRecords, getLocalizedAssessment, saveAssessmentTranslation, saveRecord } from '@/lib/records';

afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
describe('farmer language rules', () => {
  it('defaults to Hindi on a first visit', () => { localStorage.clear(); expect(DEFAULT_LANGUAGE).toBe('hi'); expect(readLanguage()).toBe('hi'); });
  it('supports exactly Hindi, English and Maithili', () => { expect(LANGUAGES).toEqual(['hi', 'en', 'mai']); });
  it.each(LANGUAGES)('remembers %s after reading device storage again', (language) => {
    writeLanguage(language);
    expect(localStorage.getItem(LANGUAGE_KEY)).toBe(language);
    expect(readLanguage()).toBe(language);
  });
  it('falls back to Hindi for an invalid saved language', () => { localStorage.setItem(LANGUAGE_KEY, 'fr'); expect(readLanguage()).toBe('hi'); });
  it('allows language switching without internet', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const network = vi.spyOn(globalThis, 'fetch');
    writeLanguage('mai'); expect(readLanguage()).toBe('mai');
    writeLanguage('hi'); expect(readLanguage()).toBe('hi');
    expect(network).not.toHaveBeenCalled();
  });
  it.each(LANGUAGES)('passes %s together with the actual photo to AI', async (language) => {
    const analyze = vi.fn().mockResolvedValue({ status: 'unavailable' });
    await requestAiAnalysis({ crop: 'Tomato', symptoms: ['brown-spots'], imageDataUrl: 'data:image/jpeg;base64,YQ==', language }, analyze);
    expect(analyze).toHaveBeenCalledWith({ crop: 'Tomato', symptoms: ['brown-spots'], imageDataUrl: 'data:image/jpeg;base64,YQ==', language });
    expect(analyze).toHaveBeenCalledTimes(1);
  });
  it('validates language before AI inference and defaults legacy requests to Hindi', () => {
    const input = { crop: 'Rice', symptoms: [], imageDataUrl: 'data:image/jpeg;base64,YQ==' };
    expect(visionInputSchema.parse(input).language).toBe('hi');
    expect(visionInputSchema.safeParse({ ...input, language: 'fr' }).success).toBe(false);
  });
  it('does not send a Hindi photo to AI while offline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const analyze = vi.fn();
    expect(await requestAiAnalysis({ crop: 'Rice', symptoms: ['wilting'], language: 'hi', imageDataUrl: 'data:image/jpeg;base64,YQ==' }, analyze)).toEqual({ status: 'offline' });
    expect(analyze).not.toHaveBeenCalled();
  });
  it('keeps original diagnoses, photos, notes and canonical IDs when caching a translation', () => {
    const original = { issue: 'Possible damage', observedSymptoms: ['Spots'], prevention: ['Check drainage'], expertAdvice: 'Ask your KVK', language: 'en' as const };
    const translated = { ...original, issue: 'संभावित नुकसान', language: 'hi' as const };
    saveRecord({ id: 'original', createdAt: '2026-12-05T07:00:00Z', crop: 'Tomato', symptoms: ['brown-spots'], notes: 'Farmer notes', imageThumb: 'data:image/jpeg;base64,YQ==', aiStatus: 'done', ai: original });
    const record = saveAssessmentTranslation('original', 'hi', translated);
    expect(record?.ai).toEqual(original);
    expect(record?.notes).toBe('Farmer notes');
    expect(record?.imageThumb).toBe('data:image/jpeg;base64,YQ==');
    expect(record?.symptoms).toEqual(['brown-spots']);
    expect(getLocalizedAssessment(getRecords()[0], 'hi')).toEqual(translated);
    expect(getLocalizedAssessment(getRecords()[0], 'en')).toEqual(original);
    expect(getLocalizedAssessment(getRecords()[0], 'mai')).toBeUndefined();
  });
});
