import type { Crop } from "./crop-data";
import type { AiResult } from "./records";

export type AnalysisRequest = { crop: Crop; symptoms: string[]; imageDataUrl?: string };
export type AnalysisResponse = { status: "done"; result: AiResult } | { status: "unavailable" | "offline" } | { status: "error"; message: string };

/**
 * Decide locally whether a photo can be sent; offline/no-photo checks never call AI.
 */
export async function requestAiAnalysis(req: AnalysisRequest, analyze?: (input: { crop: Crop; symptoms: string[]; imageDataUrl: string }) => Promise<AnalysisResponse>): Promise<AnalysisResponse> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return { status: "offline" };
  if (req.imageDataUrl && analyze) return analyze({ crop: req.crop, symptoms: req.symptoms, imageDataUrl: req.imageDataUrl });
  return { status: "unavailable" };
}
