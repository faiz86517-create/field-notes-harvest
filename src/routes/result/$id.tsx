import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Check, ClipboardList, Info, Leaf, ShieldCheck, TriangleAlert, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/site-shell";
import { getRecord, type CropRecord } from "@/lib/records";
import { EXPERT_SIGNS, symptomLabel } from "@/lib/crop-data";
import { DiagnosisCard } from "@/components/diagnosis-card";

export const Route = createFileRoute("/result/$id")({
  head: () => ({ meta: [
    { title: "Crop Check Results | KisanMitra AI" }, { name: "description", content: "Your saved crop symptoms, general preventive actions, and advice on seeking expert help." },
    { property: "og:title", content: "Crop Check Results | KisanMitra AI" }, { property: "og:description", content: "Review preliminary crop guidance, not a confirmed diagnosis." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: Result,
});

function Result() {
  const { id } = Route.useParams();
  const [record, setRecord] = useState<CropRecord>();
  const [ready, setReady] = useState(false);
  useEffect(() => { setRecord(getRecord(id)); setReady(true); }, [id]);
  if (!ready) return <main className="container-page page-main"><p className="text-muted-foreground">Loading your crop record…</p></main>;
  if (!record) return <main className="container-page page-main"><Breadcrumb current="Crop Record" /><h1 className="page-title">This record isn’t on this device.</h1><p className="page-subtitle">It may have been deleted or saved in a different browser.</p><Button asChild className="mt-6"><Link to="/dashboard">View your dashboard <ArrowRight /></Link></Button></main>;
  return <main className="container-page page-main"><Breadcrumb current="Crop Check Results" /><div className="section-top"><div><div className="eyebrow text-primary mb-3"><ClipboardList size={14} />CROP CHECK RESULTS</div><h1 className="page-title">Your {record.crop.toLowerCase()} crop record.</h1><p className="page-subtitle">{new Date(record.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · Saved on this device</p></div><span className="status-badge"><Check size={12} />Record saved</span></div>
    <div className="info-strip mt-6"><Info /><div><strong>Preliminary guidance, not a confirmed diagnosis.</strong> Consult an agricultural expert before choosing any treatment. {record.ai ? "AI results may be inaccurate." : "No AI diagnosis or confidence score has been generated."}</div></div>
    <div className="result-grid"><div>
      {record.ai ? <DiagnosisCard result={record.ai} /> : <section className="result-section pt-0"><h2><ScanIcon />Possible disease or issue</h2><p>No diagnosis is available. Symptoms alone can have several causes, including pests, disease, water stress, or nutrient imbalance.</p><div className="mt-4 flex items-center gap-2 text-xs text-amber"><WifiOff size={15} />{record.aiStatus === "offline" ? "Online AI was unavailable when this record was saved." : "This is a checklist-only record; no AI photo assessment was saved."}</div></section>}
      {record.ai && <section className="result-section"><h2><Leaf />Symptoms identified in the image</h2>{record.ai.observedSymptoms.length ? <ul className="guidance-list">{record.ai.observedSymptoms.map((s, index) => <li key={`${index}-${s}`}><Check />{s}</li>)}</ul> : <p>No specific symptoms could be identified from this photo.</p>}</section>}
      <section className="result-section"><h2><Leaf />Your reported symptoms</h2>{record.symptoms.length ? <ul className="guidance-list">{record.symptoms.map((s) => <li key={s}><Check />{symptomLabel(s)}</li>)}</ul> : <p>No symptoms selected.{!record.ai && " The photo has not been interpreted by AI."}</p>}{record.notes && <div className="mt-5 border-l-2 border-primary pl-4"><h3 className="text-sm">Your field notes</h3><p className="whitespace-pre-wrap break-words mt-2">{record.notes}</p></div>}</section>
      <section className="result-section"><h2><ShieldCheck />Suggested preventive actions</h2><ul className="guidance-list">{(record.ai?.prevention ?? ["Inspect affected plants and nearby plants regularly. Note whether symptoms are spreading.", "Check soil moisture and drainage. Avoid unnecessary watering or fertiliser until the cause is understood.", "Keep tools clean and avoid moving affected plant material to healthy areas.", "Do not choose a pesticide based only on this checklist. Share the photo and symptoms with your local Krishi Vigyan Kendra (KVK)."] ).map((p) => <li key={p}><Check />{p}</li>)}</ul></section>
      {Boolean(record.ai?.nextSteps?.length) && <section className="result-section"><h2><ClipboardList />Suggested next steps</h2><ul className="guidance-list">{record.ai?.nextSteps?.map((step, index) => <li key={`${index}-${step}`}><ArrowRight />{step}</li>)}</ul></section>}
      <section className="result-section"><h2><TriangleAlert />When to seek expert assistance</h2>{record.ai ? <p>{record.ai.expertAdvice}</p> : <ul className="guidance-list">{EXPERT_SIGNS.map((p) => <li key={p}><ArrowRight />{p}</li>)}</ul>}<p>Contact your nearest KVK or district agriculture office. Take a clear photo and describe when the problem started.</p></section>
      <div className="flex flex-wrap gap-3 mt-6"><Button asChild><Link to="/analyze">Check another crop <ArrowRight /></Link></Button><Button variant="outline" asChild><Link to="/dashboard"><ClipboardList />Your dashboard</Link></Button></div>
    </div><aside>{record.imageThumb && <div className="mb-5"><img className="w-full rounded-md max-h-80 object-contain bg-card border border-border" src={record.imageThumb} alt={`${record.crop} crop photo`} /><p className="text-xs text-muted-foreground mt-2">Your saved crop photo</p></div>}<div className="sidebar-notes"><span className="icon-tile bg-card mb-4"><ShieldCheck /></span><h3>Observe. Record. Protect.</h3><p className="mt-3">A record helps your local expert understand how your crop’s health changes over time.</p><div className="aside-divider" /><p>This record stays on this device. General preventive guidance is not a recommendation to use any pesticide.</p></div></aside></div>
  </main>;
}
function ScanIcon() { return <ClipboardList />; }
