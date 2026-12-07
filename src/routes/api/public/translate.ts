import { createFileRoute } from '@tanstack/react-router';
import { translationInputSchema } from '@/lib/analysis-schema';
import { handlePagesRequest, pagesPreflight } from '@/lib/pages-api';

export const Route = createFileRoute('/api/public/translate')({
  server: { handlers: {
    OPTIONS: ({ request }) => pagesPreflight(request),
    POST: ({ request }) => handlePagesRequest(request, translationInputSchema, async (data) => {
      const { translateCropAssessmentOnServer } = await import('@/lib/crop-ai.server');
      return translateCropAssessmentOnServer(data);
    }),
  } },
});
