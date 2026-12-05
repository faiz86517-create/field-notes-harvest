import type { Crop } from "./crop-data";
import type { AiResult } from "./records";

export type AnalysisRequest = { crop: Crop; symptoms: string[]; imageDataUrl?: string };
export type AnalysisResponse = { status: "done"; result: AiResult } | { status: "unavailable" | "offline" };

/**
 * Integration point for real AI crop analysis.
 * Not connected yet, so it never fabricates a result.
 */
export async function requestAiAnalysis(_req: AnalysisRequest): Promise<AnalysisResponse> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return { status: "offline" };
  return { status: "unavailable" };
}
