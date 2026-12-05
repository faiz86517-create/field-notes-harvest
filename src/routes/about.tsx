import { pageMeta } from "@/lib/page-metadata";
import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Heart, Leaf, WifiOff, ShieldCheck, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/site-shell";
import fieldAsset from "@/assets/bihar_rice_fields.webp.asset.json";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: pageMeta("/about") }), component: About,
});
function About() {
  const { t } = useLanguage();
  return <main className="container-page page-main"><Breadcrumb current={t("About")} /><div className="eyebrow text-primary mb-3"><Heart size={14} />{t("ROOTED IN BIHAR")}</div><h1 className="page-title">{t("KisanMitra AI")}</h1><p className="page-subtitle">{t("Smarter Farming, Healthier Crops.")}</p><img src={fieldAsset.url} alt={t("Lush rice fields, a landscape familiar to Bihar’s farmers")} className="about-image" />
    <div className="about-grid"><section><h2>{t("A small observation.")}<br />{t("A healthier harvest.")}</h2><p>{t("For many farmers in Bihar, a change in a leaf can mean a change in their livelihood. Seasonal floods, erratic rainfall, pest pressure, and limited access to timely advice make crop-health decisions difficult.")}</p><p>{t("KisanMitra AI is built to make that first step simpler: record what you see, keep a photo, and know when to ask an expert. Our aim is to bring useful crop-health support closer to the field.")}</p></section><section><h2>{t("A companion, not a replacement.")}</h2><p>{t("KisanMitra AI offers real AI photo assessments when online, symptom checklists, and records saved on your own device. Unclear images and uncertain findings are clearly identified.")}</p><p>{t("AI assessments remain preliminary—not a substitute for a local agricultural expert’s advice. Photos and reported symptoms are sent securely for analysis; no account is needed.")}</p><Button asChild className="mt-6"><Link to="/analyze">{t("Check your crop")} <ArrowRight /></Link></Button></section></div>
    <div className="feature-grid mb-8"><article className="feature-card"><span className="icon-tile"><WifiOff /></span><h3>{t("Built for real field conditions")}</h3><p>{t("Checklists work without an API. Saved records stay accessible in the open app, even if your connection drops.")}</p></article><article className="feature-card"><span className="icon-tile"><ShieldCheck /></span><h3>{t("Honesty comes first")}</h3><p>{t("No invented diagnoses. No made-up confidence scores. Clear boundaries between observations and medical-style certainty.")}</p></article><article className="feature-card"><span className="icon-tile"><Sprout /></span><h3>{t("Focused on your crops")}</h3><p>{t("Rice, wheat, maize, tomato, and potato—the crops at the heart of everyday farming in Bihar.")}</p></article></div><p className="text-xs text-muted-foreground flex items-center gap-2"><Leaf size={14} />{t("Designed to be lightweight. No account needed, no complicated setup.")}</p>
  </main>;
}
