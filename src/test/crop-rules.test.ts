import { describe, expect, it, vi } from "vitest";
import { visionInputSchema, visionOutputSchema } from "@/lib/analysis-schema";
import { matchReferenceIssues } from "@/lib/crop-data";
import { validateAnalysis } from "@/lib/validation";
import { requestAiAnalysis } from "@/lib/ai-analysis";
import { getRecords, saveRecord, saveLastSelection, getLastSelection } from "@/lib/records";

describe("crop rules", () => {
  it("only matches reference issues for the selected crop", () => {
    const names = matchReferenceIssues("Wheat", ["rust"]).map((m) => m.issue.name);
    expect(names).toEqual(["Rust"]);
  });
  it("returns nothing when no symptoms are selected", () => {
    expect(matchReferenceIssues("Rice", [])).toEqual([]);
  });
  it("requires a crop", () => {
    expect(validateAnalysis({ crop: "", symptoms: ["wilting"] }).crop).toBeDefined();
  });
  it("requires a photo or a symptom", () => {
    expect(validateAnalysis({ crop: "Rice", symptoms: [] }).symptoms).toBeDefined();
    expect(validateAnalysis({ crop: "Rice", symptoms: [], file: { type: "image/jpeg", size: 1000 } })).toEqual({});
  });
  it("rejects photos over 10 MB", () => {
    expect(validateAnalysis({ crop: "Rice", symptoms: [], file: { type: "image/jpeg", size: 11 * 1024 * 1024 } }).image).toBeDefined();
  });
  it("does not generate image diagnoses without a photo", async () => {
    expect(await requestAiAnalysis({ crop: "Rice", symptoms: ["yellow-leaves"] })).toEqual({ status: "unavailable" });
  });
  it("never calls online AI for an offline checklist", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const analyze = vi.fn();
    expect(await requestAiAnalysis({ crop: "Rice", symptoms: ["wilting"], imageDataUrl: "data:image/jpeg;base64,YQ==" }, analyze)).toEqual({ status: "offline" });
    expect(analyze).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
  it("forwards the real image, crop, and selected symptoms", async () => {
    const analyze = vi.fn().mockResolvedValue({ status: "error", message: "Busy" });
    await requestAiAnalysis({ crop: "Tomato", symptoms: ["brown-spots"], imageDataUrl: "data:image/jpeg;base64,YQ==" }, analyze);
    expect(analyze).toHaveBeenCalledWith({ crop: "Tomato", symptoms: ["brown-spots"], imageDataUrl: "data:image/jpeg;base64,YQ==" });
    expect(analyze).toHaveBeenCalledTimes(1);
  });
  it("rejects remote image URLs and unsupported crops before inference", () => {
    expect(visionInputSchema.safeParse({ crop: "Tomato", symptoms: [], imageDataUrl: "https://example.com/photo.jpg" }).success).toBe(false);
    expect(visionInputSchema.safeParse({ crop: "Cotton", symptoms: [], imageDataUrl: "data:image/jpeg;base64,YQ==" }).success).toBe(false);
  });
  it("accepts uncertain output and rejects invented confidence fields", () => {
    const result = { issue: "Unable to determine", assessment: "unclear_image", visualObservations: [], observedSymptoms: [], uncertainty: "Blurred image", prevention: [], nextSteps: ["Take a clearer photo"], expertAdvice: "Ask your KVK" };
    expect(visionOutputSchema.safeParse(result).success).toBe(true);
    expect(visionOutputSchema.safeParse({ ...result, confidence: 0.99 }).success).toBe(false);
  });
  it("stores crop records in localStorage", () => {
    localStorage.clear();
    saveRecord({ id: "rice-1", crop: "Rice", symptoms: ["wilting"], notes: "Three plants", createdAt: "2026-12-05T06:00:00Z", aiStatus: "unavailable" });
    expect(getRecords()[0]?.notes).toBe("Three plants");
    expect(getRecords()[0]?.ai).toBeUndefined();
  });
  it("remembers the last selected crop and symptoms", () => {
    saveLastSelection({ crop: "Potato", symptoms: ["leaf-curl"] });
    expect(getLastSelection()).toEqual({ crop: "Potato", symptoms: ["leaf-curl"] });
  });
  it("saves successful AI assessments into existing local history", () => {
    saveRecord({ id: "ai-tomato", crop: "Tomato", symptoms: ["brown-spots"], notes: "", createdAt: "2026-12-05T06:00:00Z", aiStatus: "done", ai: { issue: "Possible leaf damage", assessment: "uncertain", visualObservations: ["Dark leaf patches"], observedSymptoms: ["Leaf spots"], uncertainty: "Insufficient detail", prevention: ["Keep tools clean"], nextSteps: ["Take a whole-plant photo"], expertAdvice: "Contact a KVK" } });
    expect(getRecords()[0]?.ai?.visualObservations).toEqual(["Dark leaf patches"]);
    expect(getRecords()[0]?.aiStatus).toBe("done");
  });
});
