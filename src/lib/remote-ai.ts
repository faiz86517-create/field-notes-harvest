import { z } from 'zod';
import { visionInputSchema, translationInputSchema, visionOutputSchema } from './analysis-schema';
import type { AnalysisResponse } from './ai-analysis';
import { LOVABLE_ORIGIN } from './pages-config';

const responseSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('done'), result: visionOutputSchema.extend({ language: z.enum(['hi', 'en', 'mai']), model: z.string() }) }),
  z.object({ status: z.literal('error'), message: z.string().max(2000) }),
]);
async function request(endpoint: 'analyze' | 'translate', input: unknown): Promise<AnalysisResponse> {
  try {
    const response = await fetch(`${LOVABLE_ORIGIN}/api/public/${endpoint}`, {
      method: 'POST', credentials: 'omit', redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'X-KisanMitra-Client': 'github-pages' },
      body: JSON.stringify(input),
    });
    const result = responseSchema.safeParse(await response.json());
    if (result.success) return result.data;
  } catch { /* Never automatically replay a potentially billed inference. */ }
  return { status: 'error', message: 'AI analysis could not be completed. It may have started, so it has not been automatically retried. Your photo and symptoms are preserved.' };
}
export const remoteAnalyze = (input: z.input<typeof visionInputSchema>) => request('analyze', visionInputSchema.parse(input));
export const remoteTranslate = (input: z.input<typeof translationInputSchema>) => request('translate', translationInputSchema.parse(input));
