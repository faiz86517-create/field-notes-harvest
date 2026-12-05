import type { Crop } from "./crop-data";
import type { Language } from "./language";

export type AiResult = {
  issue: string;
  observedSymptoms: string[];
  confidence?: number;
  prevention: string[];
  expertAdvice: string;
  visualObservations?: string[];
  nextSteps?: string[];
  uncertainty?: string;
  assessment?: "possible_issue" | "no_visible_issue" | "uncertain" | "unclear_image" | "not_crop";
  model?: string;
  language?: Language;
};

export type CropRecord = {
  id: string;
  createdAt: string;
  crop: Crop;
  symptoms: string[];
  notes: string;
  imageThumb?: string;
  /** Present only when a real AI model returned a result. */
  ai?: AiResult;
  aiTranslations?: Partial<Record<Language, AiResult>>;
  aiStatus: "unavailable" | "offline" | "done";
};

const RECORDS_KEY = "kisanmitra.records";
const LAST_KEY = "kisanmitra.last";

export function getLocalizedAssessment(record: CropRecord | undefined, language: Language): AiResult | undefined {
  if (!record?.ai) return undefined;
  return (record.ai.language ?? "en") === language ? record.ai : record.aiTranslations?.[language];
}

export function saveAssessmentTranslation(id: string, language: Language, result: AiResult): CropRecord | undefined {
  const records = getRecords();
  const original = records.find((record) => record.id === id);
  if (!original?.ai) return undefined;
  const updated = { ...original, aiTranslations: { ...original.aiTranslations, [language]: result } };
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records.map((record) => record.id === id ? updated : record)));
    return updated;
  } catch { return undefined; }
}

export function getRecords(): CropRecord[] {
  try {
    return JSON.parse(localStorage.getItem(RECORDS_KEY) ?? "[]") as CropRecord[];
  } catch {
    return [];
  }
}

export function getRecord(id: string): CropRecord | undefined {
  return getRecords().find((r) => r.id === id);
}

export function saveRecord(record: CropRecord) {
  const all = [record, ...getRecords().filter((r) => r.id !== record.id)].slice(0, 50);
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(all));
  } catch {
    // Storage full: retry without photos.
    localStorage.setItem(RECORDS_KEY, JSON.stringify(all.map((r) => ({ ...r, imageThumb: undefined }))));
  }
}

export function deleteRecord(id: string) {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(getRecords().filter((r) => r.id !== id)));
}

export type LastSelection = { crop?: Crop; symptoms: string[] };

export function getLastSelection(): LastSelection {
  try {
    return { symptoms: [], ...(JSON.parse(localStorage.getItem(LAST_KEY) ?? "{}") as Partial<LastSelection>) };
  } catch {
    return { symptoms: [] };
  }
}

export function saveLastSelection(sel: LastSelection) {
  localStorage.setItem(LAST_KEY, JSON.stringify(sel));
}
