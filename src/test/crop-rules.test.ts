import { describe, expect, it } from "vitest";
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
  it("never fabricates AI diagnoses when no model is connected", async () => {
    expect(await requestAiAnalysis({ crop: "Rice", symptoms: ["yellow-leaves"] })).toEqual({ status: "unavailable" });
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
});
