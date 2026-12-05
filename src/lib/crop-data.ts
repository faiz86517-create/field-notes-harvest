export const CROPS = ["Rice", "Wheat", "Maize", "Tomato", "Potato"] as const;
export type Crop = (typeof CROPS)[number];

export const SYMPTOMS = [
  { id: "yellow-leaves", label: "Yellowing leaves" },
  { id: "brown-spots", label: "Brown or dark spots on leaves" },
  { id: "white-powder", label: "White powder on leaves" },
  { id: "wilting", label: "Wilting or drooping plants" },
  { id: "leaf-curl", label: "Curling or twisted leaves" },
  { id: "holes", label: "Holes or chewed leaves" },
  { id: "stem-rot", label: "Soft or rotting stem base" },
  { id: "stunted", label: "Stunted growth" },
  { id: "rust", label: "Orange or rust-coloured streaks" },
  { id: "insects", label: "Visible insects or larvae" },
] as const;
export type SymptomId = (typeof SYMPTOMS)[number]["id"];

export function symptomLabel(id: string): string {
  return SYMPTOMS.find((s) => s.id === id)?.label ?? id;
}

export type ReferenceIssue = {
  name: string;
  crops: Crop[];
  signs: SymptomId[];
  prevention: string[];
};

/** General field-reference notes, matched by symptoms. Not an AI diagnosis. */
export const REFERENCE_ISSUES: ReferenceIssue[] = [
  {
    name: "Leaf blast",
    crops: ["Rice"],
    signs: ["brown-spots", "yellow-leaves"],
    prevention: ["Avoid excess nitrogen fertiliser.", "Remove infected stubble after harvest.", "Use resistant seed varieties next season."],
  },
  {
    name: "Bacterial leaf blight",
    crops: ["Rice"],
    signs: ["yellow-leaves", "wilting"],
    prevention: ["Keep field drainage clear.", "Avoid clipping seedling tips at transplanting.", "Use balanced fertiliser."],
  },
  {
    name: "Stem borer",
    crops: ["Rice", "Maize"],
    signs: ["insects", "wilting", "holes"],
    prevention: ["Remove and destroy affected tillers.", "Use light traps at field edges.", "Clear stubble after harvest."],
  },
  {
    name: "Rust",
    crops: ["Wheat", "Maize"],
    signs: ["rust", "yellow-leaves"],
    prevention: ["Sow on recommended dates.", "Choose rust-resistant varieties.", "Inspect fields weekly in cool, humid weather."],
  },
  {
    name: "Powdery mildew",
    crops: ["Wheat", "Tomato"],
    signs: ["white-powder", "leaf-curl"],
    prevention: ["Improve spacing for airflow.", "Avoid overhead watering late in the day.", "Remove badly affected leaves."],
  },
  {
    name: "Fall armyworm",
    crops: ["Maize"],
    signs: ["holes", "insects"],
    prevention: ["Check leaf whorls for larvae every few days.", "Hand-pick egg masses.", "Encourage birds and natural predators."],
  },
  {
    name: "Early or late blight",
    crops: ["Tomato", "Potato"],
    signs: ["brown-spots", "yellow-leaves", "stem-rot"],
    prevention: ["Rotate crops; avoid planting after tomato or potato.", "Water at the base, not over leaves.", "Remove infected leaves promptly."],
  },
  {
    name: "Leaf curl virus",
    crops: ["Tomato", "Potato"],
    signs: ["leaf-curl", "stunted", "insects"],
    prevention: ["Control whiteflies and aphids early.", "Uproot and destroy infected plants.", "Use healthy, certified seedlings or seed tubers."],
  },
  {
    name: "Nutrient deficiency",
    crops: ["Rice", "Wheat", "Maize", "Tomato", "Potato"],
    signs: ["yellow-leaves", "stunted"],
    prevention: ["Get a soil test from the nearest Krishi Vigyan Kendra.", "Use balanced fertiliser and organic manure.", "Avoid waterlogging."],
  },
];

export type ReferenceMatch = { issue: ReferenceIssue; matchedSigns: SymptomId[] };

/** Returns reference issues for the crop sharing at least one selected symptom, most overlap first. */
export function matchReferenceIssues(crop: Crop, symptoms: readonly string[]): ReferenceMatch[] {
  return REFERENCE_ISSUES.filter((i) => i.crops.includes(crop))
    .map((issue) => ({ issue, matchedSigns: issue.signs.filter((s) => symptoms.includes(s)) }))
    .filter((m) => m.matchedSigns.length > 0)
    .sort((a, b) => b.matchedSigns.length - a.matchedSigns.length);
}

export const EXPERT_SIGNS = [
  "Problem spreads to many plants within a few days.",
  "More than a quarter of the field shows symptoms.",
  "Plants are dying or the stem base is rotting.",
  "You are unsure which pesticide or dose to use.",
];
