import { createServerFn } from "@tanstack/react-start";
import { visionInputSchema, translationInputSchema } from "./analysis-schema";

export const analyzeCropImage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => visionInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { analyzeCropImageOnServer } = await import("./crop-ai.server");
    return analyzeCropImageOnServer(data);
  });

export const translateCropAssessment = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => translationInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { translateCropAssessmentOnServer } = await import("./crop-ai.server");
    return translateCropAssessmentOnServer(data);
  });
