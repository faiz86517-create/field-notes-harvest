import { pageMeta } from "@/lib/page-metadata";
import { useLanguage } from "@/components/language-provider";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowRight, Camera, Check, ImagePlus, Leaf, ShieldCheck, Sprout, Trash2, Wheat, WifiOff, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Breadcrumb } from "@/components/site-shell";
import { CROPS, SYMPTOMS, type Crop } from "@/lib/crop-data";
import { getLastSelection, saveLastSelection, saveRecord, type CropRecord } from "@/lib/records";
import { validateAnalysis, type FormErrors } from "@/lib/validation";
import { requestAiAnalysis } from "@/lib/ai-analysis";
import { analyzeCropImage } from "@/lib/crop-analysis.functions";
import { useOnline } from "@/hooks/use-crop-state";
import { IS_GITHUB_PAGES } from "@/lib/pages-config";
import { remoteAnalyze } from "@/lib/remote-ai";

export const Route = createFileRoute("/analyze")({
  head: () => ({ meta: pageMeta("/analyze") }),
  component: Analyze,
});

export function CropIcon({ crop, size = 24 }: { crop: string; size?: number }) {
  if (crop === "Rice" || crop === "Wheat") return <Wheat size={size} strokeWidth={1.5} />;
  if (crop === "Maize") return <Sprout size={size} strokeWidth={1.5} />;
  return <Leaf size={size} strokeWidth={1.5} />;
}

function Analyze() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const analyzeImage = useServerFn(analyzeCropImage);
  const online = useOnline();
  const [crop, setCrop] = useState<Crop | "">("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [storageError, setStorageError] = useState("");
  const [aiError, setAiError] = useState("");
  const pendingRecord = useRef<CropRecord | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const last = getLastSelection();
    if (last.crop && CROPS.includes(last.crop)) setCrop(last.crop);
    setSymptoms(last.symptoms.filter((s) => SYMPTOMS.some((item) => item.id === s)));
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { saveLastSelection({ ...(crop ? { crop } : {}), symptoms }); } catch { /* The form still works when storage is unavailable. */ }
  }, [crop, symptoms, hydrated]);

  async function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    if (!chosen) return;
    const error = validateAnalysis({ crop: crop || "Rice", symptoms: ["selected"], file: chosen }).image;
    if (error) { setErrors((e) => ({ ...e, image: error })); return; }
    const url = URL.createObjectURL(chosen);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const ratio = Math.min(1, 700 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * ratio);
      canvas.height = Math.round(image.height * ratio);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Image preview unavailable");
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      setPreview(canvas.toDataURL("image/jpeg", 0.7));
      setFile(chosen);
      setErrors((e) => ({ ...e, image: "" }));
    } catch { setErrors((e) => ({ ...e, image: "This photo could not be opened. Try a JPG, PNG, or WebP photo." })); }
    finally { URL.revokeObjectURL(url); event.target.value = ""; }
  }

  async function persist(record: CropRecord) {
    pendingRecord.current = record;
    try {
      saveRecord(record);
      pendingRecord.current = undefined;
      await navigate({ to: "/result/$id", params: { id: record.id } });
    } catch { setStorageError("Your result is ready, but could not be saved. Enable browser storage or free space, then choose Save result again. AI will not be called again."); }
  }

  async function submit(checklistOnly = false) {
    if (busy) return;
    const validation = validateAnalysis({ crop, symptoms, ...(file ? { file } : {}) });
    setErrors(validation);
    if (Object.keys(validation).length || !crop) return;
    setBusy(true);
    setStorageError("");
    setAiError("");
    try {
      const response = checklistOnly ? { status: online ? "unavailable" as const : "offline" as const } : await requestAiAnalysis({ crop, symptoms, language, ...(preview ? { imageDataUrl: preview } : {}) }, (data) => IS_GITHUB_PAGES ? remoteAnalyze(data) : analyzeImage({ data }));
      if (response.status === "error") { setAiError(response.message); return; }
      const record: CropRecord = {
        id: crypto.randomUUID(), createdAt: new Date().toISOString(), crop, symptoms, notes,
        ...(preview ? { imageThumb: preview } : {}),
        aiStatus: response.status,
        ...(response.status === "done" ? { ai: response.result } : {}),
      };
      await persist(record);
    } catch { setAiError("The connection was interrupted. AI may have started, so it has not been automatically retried. Your photo and symptoms are still here."); }
    finally { setBusy(false); }
  }

  return <main className="container-page page-main">
    <Breadcrumb current={t("Analyze Crop")} />
    <div className="eyebrow text-primary mb-3"><Leaf size={14} />{t("YOUR CROP, OUR CARE")}</div>
    <h1 className="page-title">{t("Let’s check your crop.")}</h1>
    <p className="page-subtitle">{t("A few observations today can help protect your harvest tomorrow.")}</p>
    <div className="info-strip mt-6"><Info /><div><strong>{online ? t("AI photo analysis is available.") : t("AI analysis is unavailable offline.")}</strong> {online ? t("Upload a photo for preliminary crop-health guidance. Photos and selected symptoms are sent securely for analysis; saved records remain on this device.") : t("You can still record symptoms and view general checklist guidance. No photo diagnosis will be generated.")}</div></div>
    <div className="analysis-grid">
      <form onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <section className="form-section"><h2><span className="step-number">1</span>{t("Choose your crop")}</h2><p className="field-hint">{t("What are you growing?")}</p>
          <div className="crop-grid">{CROPS.map((c) => <Button type="button" key={c} variant="ghost" className="crop-option" aria-pressed={crop === c} onClick={() => setCrop(c)}><CropIcon crop={c} />{t(c)}</Button>)}</div>
          {errors.crop && <p className="field-error" role="alert">{t(errors.crop)}</p>}
        </section>
        <section className="form-section"><h2><span className="step-number">2</span>{t("Add a crop photo")} <span className="text-xs font-normal text-muted-foreground">{t("(optional)")}</span></h2><p className="field-hint">{t("A clear photo can be saved with your crop record.")}</p>
          <input ref={input} type="file" accept="image/*" className="hidden" aria-label={t("Upload crop photo")} onChange={(e) => void selectImage(e)} />
          <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" aria-label={t("Take crop photo")} onChange={(e) => void selectImage(e)} />
          <div className="photo-zone">{preview ? <><img className="photo-preview" src={preview} alt={t("Selected crop photo preview")} /><div className="flex justify-center gap-3 mt-4"><Button type="button" variant="outline" onClick={() => input.current?.click()}><ImagePlus />{t("Change photo")}</Button><Button type="button" variant="ghost" aria-label={t("Remove photo")} onClick={() => { setPreview(""); setFile(undefined); }}><Trash2 /></Button></div></> : <><span className="icon-tile"><ImagePlus /></span><h3>{t("A closer look at your crop")}</h3><p>{t("JPG, PNG or WebP · Up to 10 MB")}</p><div className="flex justify-center gap-3 mt-5 flex-wrap"><Button type="button" variant="outline" onClick={() => input.current?.click()}><ImagePlus />{t("Upload photo")}</Button><Button type="button" variant="ghost" onClick={() => camera.current?.click()}><Camera />{t("Take a photo")}</Button></div></>}</div>
          {errors.image && <p className="field-error" role="alert">{t(errors.image)}</p>}
        </section>
        <section className="form-section"><h2><span className="step-number">3</span>{t("What do you notice?")}</h2><p className="field-hint">{t("Select all symptoms you see. This checklist works without internet.")}</p>
          <div className="symptom-grid">{SYMPTOMS.map((s) => <label className="symptom-label" key={s.id}><Checkbox checked={symptoms.includes(s.id)} onCheckedChange={(checked) => setSymptoms((all) => checked ? [...all, s.id] : all.filter((id) => id !== s.id))} />{t(s.label)}</label>)}</div>
          {errors.symptoms && <p className="field-error" role="alert">{t(errors.symptoms)}</p>}
          <label className="block text-sm font-medium mt-6" htmlFor="notes">{t("Field notes")} <span className="font-normal text-muted-foreground">{t("(optional)")}</span></label>
          <textarea id="notes" value={notes} maxLength={1000} onChange={(e) => setNotes(e.target.value)} placeholder={t("When did symptoms start? How many plants are affected?")} className="mt-2 w-full min-h-24 rounded-md border border-input bg-card px-3 py-3 text-sm outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground" />
        </section>
        <div className="flex flex-wrap items-center gap-5 mt-6"><Button type="submit" size="lg" disabled={busy || Boolean(storageError)}>{busy ? t("Analyzing your crop…") : aiError ? t("Retry AI analysis") : t("Analyze Crop")}<ArrowRight /></Button><span className="text-xs text-muted-foreground flex items-center gap-1.5"><ShieldCheck size={14} />{t("Saved only on this device")}</span></div>
        {busy && <p role="status" className="text-sm text-muted-foreground mt-4">{t("Examining the photo and preparing guidance. This may take a little while; please keep this page open.")}</p>}
        {aiError && <div className="info-strip mt-4" role="alert"><Info /><div><p>{t(aiError)}</p><Button type="button" variant="outline" className="mt-3" onClick={() => void submit(true)}>{t("Save checklist without AI")}</Button></div></div>}
        {storageError && <div role="alert" className="mt-4"><p className="field-error">{t(storageError)}</p><Button type="button" variant="outline" className="mt-3" onClick={() => { const record = pendingRecord.current; if (record) void persist(record); }}>{t("Save result again")}</Button></div>}
      </form>
      <aside className="sidebar-notes"><span className="icon-tile bg-card mb-4"><Camera /></span><h3>{t("A good photo makes a difference.")}</h3><ul><li>{t("Use natural daylight, without flash.")}</li><li>{t("Keep the affected leaf in focus.")}</li><li>{t("Capture both a close-up and the surrounding plant when possible.")}</li><li>{t("Avoid shadows and blurry photos.")}</li></ul><div className="aside-divider" /><h3 className="flex items-center gap-2"><Check size={18} />{t("Works in the field")}</h3><p className="mt-3">{t("Your crop selection and symptoms are remembered on this device, even with a weak connection.")}</p><div className="aside-divider" /><p className="flex items-start gap-2"><Info size={16} className="shrink-0 mt-1" />{t("Checklist guidance is not a confirmed diagnosis. Consult a local agricultural expert before treatment.")}</p></aside>
    </div>
  </main>;
}
