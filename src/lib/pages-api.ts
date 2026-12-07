import type { z } from 'zod';
import type { AnalysisResponse } from './ai-analysis';
import { PAGES_ORIGIN } from './pages-config';

const MAX_BODY_BYTES = 2_050_000;
/** Origin checks prevent cross-site browser abuse, not requests from custom HTTP clients. */
export function pagesHeaders(request: Request): Headers {
  const headers = new Headers({ 'Vary': 'Origin', 'Cache-Control': 'no-store' });
  if (request.headers.get('origin') === PAGES_ORIGIN) {
    headers.set('Access-Control-Allow-Origin', PAGES_ORIGIN);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, X-KisanMitra-Client');
    headers.set('Access-Control-Max-Age', '600');
  }
  return headers;
}
export function pagesPreflight(request: Request): Response {
  return new Response(null, { status: request.headers.get('origin') === PAGES_ORIGIN ? 204 : 403, headers: pagesHeaders(request) });
}
export async function handlePagesRequest<T>(request: Request, schema: z.ZodType<T>, run: (input: T) => Promise<AnalysisResponse>): Promise<Response> {
  const headers = pagesHeaders(request);
  const fail = (status: number, message: string) => Response.json({ status: 'error', message }, { status, headers });
  if (request.headers.get('origin') !== PAGES_ORIGIN || request.headers.get('x-kisanmitra-client') !== 'github-pages') return fail(403, 'This AI connection is only available to the KisanMitra GitHub Pages app.');
  if (request.headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json') return fail(415, 'Please send a valid crop assessment request.');
  const reader = request.body?.getReader();
  if (!reader) return fail(400, 'The request is empty.');
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAX_BODY_BYTES) { await reader.cancel(); return fail(413, 'This photo is too large. Please choose a smaller crop photo.'); }
      chunks.push(chunk.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const parsed = schema.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    if (!parsed.success) return fail(400, 'Please send a valid crop assessment request.');
    headers.set('Content-Type', 'application/json');
    // Deliver headers immediately, then drain the complete model stream without replay.
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder();
        controller.enqueue(encoder.encode('\n'));
        let result: AnalysisResponse;
        try { result = await run(parsed.data); }
        catch { result = { status: 'error', message: 'AI analysis could not be completed. It may have started, so it has not been automatically retried. Your photo and symptoms are preserved.' }; }
        try { controller.enqueue(encoder.encode(JSON.stringify(result))); controller.close(); } catch { /* Caller disconnected; inference was still drained. */ }
      },
    });
    return new Response(body, { headers });
  } catch { return fail(400, 'Please send a valid crop assessment request.'); }
}
