import { afterEach, describe, expect, it, vi } from 'vitest';
import { handlePagesRequest, pagesPreflight } from '@/lib/pages-api';
import { visionInputSchema, translationInputSchema } from '@/lib/analysis-schema';
import { LOVABLE_ORIGIN, PAGES_BASE, PAGES_ORIGIN } from '@/lib/pages-config';
import { remoteAnalyze, remoteTranslate } from '@/lib/remote-ai';

const photo = { crop: 'Tomato', symptoms: ['brown-spots'], language: 'hi', imageDataUrl: 'data:image/jpeg;base64,YQ==' };
const finding = { issue: 'Possible damage', assessment: 'uncertain', visualObservations: ['Spots'], observedSymptoms: ['Spots'], uncertainty: 'Not confirmed', prevention: ['Inspect'], nextSteps: ['Ask KVK'], expertAdvice: 'Ask your KVK' };
const request = (body: unknown, origin = PAGES_ORIGIN, client = 'github-pages') => new Request('https://example.test/api/public/analyze', { method: 'POST', headers: { origin, 'content-type': 'application/json', 'x-kisanmitra-client': client }, body: JSON.stringify(body) });
afterEach(() => vi.restoreAllMocks());

describe('existing-repository Pages rules', () => {
  it('keeps the exact submitted repository path and owner', () => {
    expect(PAGES_BASE).toBe('/field-notes-harvest');
    expect(PAGES_ORIGIN).toBe('https://faiz86517-create.github.io');
    expect(LOVABLE_ORIGIN).toBe('https://field-notes-harvest.lovable.app');
  });
  it('allows preflight only from the submitted owner origin', () => {
    expect(pagesPreflight(request(photo)).status).toBe(204);
    const denied = pagesPreflight(request(photo, 'https://attacker.example'));
    expect(denied.status).toBe(403);
    expect(denied.headers.has('access-control-allow-origin')).toBe(false);
  });
  it('rejects an unapproved origin before inference', async () => {
    const run = vi.fn();
    expect((await handlePagesRequest(request(photo, 'https://attacker.example'), visionInputSchema, run)).status).toBe(403);
    expect(run).not.toHaveBeenCalled();
  });
  it('rejects a missing app header before inference', async () => {
    const run = vi.fn();
    expect((await handlePagesRequest(request(photo, PAGES_ORIGIN, ''), visionInputSchema, run)).status).toBe(403);
    expect(run).not.toHaveBeenCalled();
  });
  it('rejects oversized actual bodies rather than trusting content length', async () => {
    const run = vi.fn();
    expect((await handlePagesRequest(request({ imageDataUrl: 'a'.repeat(2_050_001) }), visionInputSchema, run)).status).toBe(413);
    expect(run).not.toHaveBeenCalled();
  });
  it('rejects remote image URLs and invalid languages before inference', async () => {
    const run = vi.fn();
    expect((await handlePagesRequest(request({ ...photo, imageDataUrl: 'https://example.test/photo.jpg' }), visionInputSchema, run)).status).toBe(400);
    expect((await handlePagesRequest(request({ ...photo, language: 'fr' }), visionInputSchema, run)).status).toBe(400);
    expect(run).not.toHaveBeenCalled();
  });
  it('passes validated crop data once and returns the real result with CORS', async () => {
    const result = { status: 'done' as const, result: { ...finding, assessment: 'uncertain' as const, language: 'hi' as const, model: 'openai/gpt-6-astra' } };
    const run = vi.fn().mockResolvedValue(result);
    const response = await handlePagesRequest(request(photo), visionInputSchema, run);
    expect(await response.json()).toEqual(result);
    expect(run).toHaveBeenCalledExactlyOnceWith(photo);
    expect(response.headers.get('access-control-allow-origin')).toBe(PAGES_ORIGIN);
  });
  it('translation forwards saved findings without an image', async () => {
    const run = vi.fn().mockResolvedValue({ status: 'error', message: 'Translation unavailable' });
    const input = { language: 'mai', source: finding };
    const response = await handlePagesRequest(request(input), translationInputSchema, run);
    expect((await response.json()).status).toBe('error');
    expect(run).toHaveBeenCalledExactlyOnceWith(input);
  });
  it('remote photo calls the published Lovable endpoint without browser credentials', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ status: 'error', message: 'Unavailable' }));
    await remoteAnalyze(visionInputSchema.parse(photo));
    expect(fetcher).toHaveBeenCalledExactlyOnceWith('https://field-notes-harvest.lovable.app/api/public/analyze', expect.objectContaining({ method: 'POST', credentials: 'omit' }));
    expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toEqual(photo);
  });
  it('remote translation calls only the translation endpoint', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ status: 'error', message: 'Unavailable' }));
    await remoteTranslate(translationInputSchema.parse({ language: 'mai', source: finding }));
    expect(fetcher).toHaveBeenCalledExactlyOnceWith('https://field-notes-harvest.lovable.app/api/public/translate', expect.objectContaining({ method: 'POST' }));
  });
  it('does not replay a failed remote inference', async () => {
    const fetcher = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Disconnected'));
    expect((await remoteAnalyze(visionInputSchema.parse(photo))).status).toBe('error');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
