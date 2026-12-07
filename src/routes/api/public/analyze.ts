import { createFileRoute } from '@tanstack/react-router';
import { visionInputSchema } from '@/lib/analysis-schema';
import { handlePagesRequest, pagesPreflight } from '@/lib/pages-api';

export const Route = createFileRoute('/api/public/analyze')({
  server: { handlers: {
    OPTIONS: ({ request }) => pagesPreflight(request),
    POST: ({ request }) => handlePagesRequest(request, visionInputSchema, async (data) => {
      const { analyzeCropImageOnServer } = await import('@/lib/crop-ai.server');
      return analyzeCropImageOnServer(data);
    }),
  } },
});
