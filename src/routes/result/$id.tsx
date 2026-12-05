import { pageMeta } from "@/lib/page-metadata";
import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Check, ClipboardList, Info, Leaf, ShieldCheck, TriangleAlert, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/site-shell";
import { getRecord, type CropRecord } from "@/lib/records";
import { EXPERT_SIGNS, symptomLabel } from "@/lib/crop-data";
import { DATE_LOCALES, LANGUAGE_NAMES } from "@/lib/language";
import { useLocalizedAssessment } from "@/hooks/use-localized-assessment";
import { DiagnosisCard } from "@/components/diagnosis-card";

export const Route = createFileRoute("/result/$id")({
  head: () => ({ meta: pageMeta("/result") }), component: Result,
});

function Result() {
  const { t, language } = useLanguage();
  const { id } = Route.useParams();
  const [record, setRecord] = useState<CropRecord>();
  const [ready, setReady] = useState(false);
  const { ai, translating, translationError, originalLanguage, retryTranslation } = useLocalizedAssessment(record, setRecord);
  useEffect(() => { setRecord(getRecord(id)); setReady(true); }, [id]);
  if (!ready) return <main className="container-page page-main"><p className="text-muted-foreground">{t("Loading your crop record…")}</p></main>;
  if (!record) return <main className="container-page page-main"><Breadcrumb current={t("Crop Record")} /><h1 className="page-title">{t("This record isn’t on this device.")}</h1><p className="page-subtitle">{t("It may have been deleted or saved in a different browser.")}</p><Button asChild className="mt-6"><Link to="/dashboard">{t("View your dashboard")} <ArrowRight /></Link></Button></main>;
  return <main className="container-page page-main"><Breadcrumb current={t("Crop Check Results")} /><div className="section-top"><div><div className="eyebrow text-primary mb-3"><ClipboardList size={14} />{t("CROP CHECK RESULTS")}</div><h1 className="page-title">{t("Your {crop} crop record.", { crop: t(record.crop) })}</h1><p className="page-subtitle">{new Date(record.createdAt).toLocaleDateString(DATE_LOCALES[language], { day: "numeric", month: "long", year: "numeric" })} · {t("Saved on this device")}</p></div><span className="status-badge"><Check size={12} />{t("Record saved")}</span></div>
    <div className="info-strip mt-6"><Info /><div><strong>{t("Preliminary guidance, not a confirmed diagnosis.")}</strong> {t("Consult an agricultural expert before choosing any treatment.")} {ai ? t("AI results may be inaccurate.") : t("No AI diagnosis or confidence score has been generated.")}</div></div>
    {translating && <p role="status" className="mt-4 text-sm text-muted-foreground">{t("Preparing this saved report in your language…")}</p>}
    {originalLanguage && !translating && <div className="info-strip mt-4"><Info /><div><p>{t(translationError ? "The saved report could not be translated. The original findings are unchanged." : "Showing the original saved report. Its translation is not saved in this language yet; connect to the internet to translate it.")}</p>{translationError && <Button variant="outline" className="mt-3" onClick={retryTranslation}>{t("Retry translation")}</Button>}</div></div>}
    <div className="result-grid"><div>
      {ai && <p className="mb-3 text-xs text-muted-foreground">{t("Report language")}: {LANGUAGE_NAMES[ai.language ?? 'en']}</p>}
      {ai ? <DiagnosisCard result={ai} /> : <section className="result-section pt-0"><h2><ScanIcon />{t("Possible disease or issue")}</h2><p>{t("No diagnosis is available. Symptoms alone can have several causes, including pests, disease, water stress, or nutrient imbalance.")}</p><div className="mt-4 flex items-center gap-2 text-xs text-amber"><WifiOff size={15} />{record.aiStatus === "offline" ? t("Online AI was unavailable when this record was saved.") : t("This is a checklist-only record; no AI photo assessment was saved.")}</div></section>}
      {ai && <section className="result-section"><h2><Leaf />{t("Symptoms identified in the image")}</h2>{ai.observedSymptoms.length ? <ul className="guidance-list">{ai.observedSymptoms.map((s, index) => <li key={`${index}-${s}`}><Check />{s}</li>)}</ul> : <p>{t("No specific symptoms could be identified from this photo.")}</p>}</section>}
      <section className="result-section"><h2><Leaf />{t("Your reported symptoms")}</h2>{record.symptoms.length ? <ul className="guidance-list">{record.symptoms.map((s) => <li key={s}><Check />{t(symptomLabel(s))}</li>)}</ul> : <p>{t("No symptoms selected.")}{!ai && " " + t("The photo has not been interpreted by AI.")}</p>}{record.notes && <div className="mt-5 border-l-2 border-primary pl-4"><h3 className="text-sm">{t("Your field notes")}</h3><p className="whitespace-pre-wrap break-words mt-2">{record.notes}</p></div>}</section>
      <section className="result-section"><h2><ShieldCheck />{t("Suggested preventive actions")}</h2><ul className="guidance-list">{(ai?.prevention ?? [t("Inspect affected plants and nearby plants regularly. Note whether symptoms are spreading."), t("Check soil moisture and drainage. Avoid unnecessary watering or fertiliser until the cause is understood."), t("Keep tools clean and avoid moving affected plant material to healthy areas."), t("Do not choose a pesticide based only on this checklist. Share the photo and symptoms with your local Krishi Vigyan Kendra (KVK).")] ).map((p) => <li key={p}><Check />{p}</li>)}</ul></section>
      {Boolean(ai?.nextSteps?.length) && <section className="result-section"><h2><ClipboardList />{t("Suggested next steps")}</h2><ul className="guidance-list">{ai?.nextSteps?.map((step, index) => <li key={`${index}-${step}`}><ArrowRight />{step}</li>)}</ul></section>}
      <section className="result-section"><h2><TriangleAlert />{t("When to seek expert assistance")}</h2>{ai ? <p>{ai.expertAdvice}</p> : <ul className="guidance-list">{EXPERT_SIGNS.map((p) => <li key={p}><ArrowRight />{t(p)}</li>)}</ul>}<p>{t("Contact your nearest KVK or district agriculture office. Take a clear photo and describe when the problem started.")}</p></section>
      <div className="flex flex-wrap gap-3 mt-6"><Button asChild><Link to="/analyze">{t("Check another crop")} <ArrowRight /></Link></Button><Button variant="outline" asChild><Link to="/dashboard"><ClipboardList />{t("Your dashboard")}</Link></Button></div>
    </div><aside>{record.imageThumb && <div className="mb-5"><img className="w-full rounded-md max-h-80 object-contain bg-card border border-border" src={record.imageThumb} alt={t("{crop} crop photo", { crop: t(record.crop) })} /><p className="text-xs text-muted-foreground mt-2">{t("Your saved crop photo")}</p></div>}<div className="sidebar-notes"><span className="icon-tile bg-card mb-4"><ShieldCheck /></span><h3>{t("Observe. Record. Protect.")}</h3><p className="mt-3">{t("A record helps your local expert understand how your crop’s health changes over time.")}</p><div className="aside-divider" /><p>{t("This record stays on this device. General preventive guidance is not a recommendation to use any pesticide.")}</p></div></aside></div>
  </main>;
}
function ScanIcon() { return <ClipboardList />; }
