import { z } from "zod";
import { CROPS, SYMPTOMS } from "./crop-data";
import { LANGUAGES } from "./language";

export const visionInputSchema = z.object({
  language: z.enum(LANGUAGES).default("hi"),
  crop: z.enum(CROPS),
  symptoms: z.array(z.string().refine((s) => SYMPTOMS.some((item) => item.id === s))).max(10),
  imageDataUrl: z.string().max(2_000_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
});

export const visionOutputSchema = z.object({
  issue: z.string().min(1).max(500),
  assessment: z.enum(["possible_issue", "no_visible_issue", "uncertain", "unclear_image", "not_crop"]),
  visualObservations: z.array(z.string().max(1000)).max(10),
  observedSymptoms: z.array(z.string().max(500)).max(10),
  uncertainty: z.string().min(1).max(1500),
  prevention: z.array(z.string().max(1000)).max(8),
  nextSteps: z.array(z.string().max(1000)).min(1).max(8),
  expertAdvice: z.string().min(1).max(1500),
}).strict();

export const translationInputSchema = z.object({ language: z.enum(LANGUAGES), source: visionOutputSchema });

/** No numerical confidence field: this model does not expose calibrated disease probabilities. */
export const visionJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    issue: { type: "string" },
    assessment: { type: "string", enum: ["possible_issue", "no_visible_issue", "uncertain", "unclear_image", "not_crop"] },
    visualObservations: { type: "array", items: { type: "string" } },
    observedSymptoms: { type: "array", items: { type: "string" } },
    uncertainty: { type: "string" },
    prevention: { type: "array", items: { type: "string" } },
    nextSteps: { type: "array", items: { type: "string" } },
    expertAdvice: { type: "string" },
  },
  required: ["issue", "assessment", "visualObservations", "observedSymptoms", "uncertainty", "prevention", "nextSteps", "expertAdvice"],
};
