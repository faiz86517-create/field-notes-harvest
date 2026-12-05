export const MAX_IMAGE_MB = 10;

export type AnalysisForm = { crop: string; symptoms: string[]; file?: { type: string; size: number } };

export type FormErrors = { crop?: string; symptoms?: string; image?: string };
export function validateAnalysis(f: AnalysisForm): FormErrors {
  const errors: FormErrors = {};
  if (!f.crop) errors.crop = "Please choose your crop.";
  if (!f.file && f.symptoms.length === 0) errors.symptoms = "Add a photo or select at least one symptom.";
  if (f.file && !f.file.type.startsWith("image/")) errors.image = "Please choose an image file.";
  else if (f.file && f.file.size > MAX_IMAGE_MB * 1024 * 1024) errors.image = `Photo must be under ${MAX_IMAGE_MB} MB.`;
  return errors;
}
