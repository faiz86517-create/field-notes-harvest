import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Heart, Leaf, WifiOff, ShieldCheck, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/site-shell";
import fieldAsset from "@/assets/bihar_rice_fields.webp.asset.json";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "For Bihar’s Farmers | About KisanMitra AI" }, { name: "description", content: "Why KisanMitra AI brings practical, lightweight crop-health support to Bihar’s farmers." },
    { property: "og:title", content: "For Bihar’s Farmers | About KisanMitra AI" }, { property: "og:description", content: "A crop-health companion designed around real field conditions and unreliable connectivity." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: About,
});
function About() {
  return <main className="container-page page-main"><Breadcrumb current="About" /><div className="eyebrow text-primary mb-3"><Heart size={14} />ROOTED IN BIHAR</div><h1 className="page-title">KisanMitra AI</h1><p className="page-subtitle">Smarter Farming, Healthier Crops.</p><img src={fieldAsset.url} alt="Lush rice fields, a landscape familiar to Bihar’s farmers" className="about-image" />
    <div className="about-grid"><section><h2>A small observation.<br />A healthier harvest.</h2><p>For many farmers in Bihar, a change in a leaf can mean a change in their livelihood. Seasonal floods, erratic rainfall, pest pressure, and limited access to timely advice make crop-health decisions difficult.</p><p>KisanMitra AI is built to make that first step simpler: record what you see, keep a photo, and know when to ask an expert. Our aim is to bring useful crop-health support closer to the field.</p></section><section><h2>A companion, not a replacement.</h2><p>KisanMitra AI offers real AI photo assessments when online, symptom checklists, and records saved on your own device. Unclear images and uncertain findings are clearly identified.</p><p>AI assessments remain preliminary—not a substitute for a local agricultural expert’s advice. Photos and reported symptoms are sent securely for analysis; no account is needed.</p><Button asChild className="mt-6"><Link to="/analyze">Check your crop <ArrowRight /></Link></Button></section></div>
    <div className="feature-grid mb-8"><article className="feature-card"><span className="icon-tile"><WifiOff /></span><h3>Built for real field conditions</h3><p>Checklists work without an API. Saved records stay accessible in the open app, even if your connection drops.</p></article><article className="feature-card"><span className="icon-tile"><ShieldCheck /></span><h3>Honesty comes first</h3><p>No invented diagnoses. No made-up confidence scores. Clear boundaries between observations and medical-style certainty.</p></article><article className="feature-card"><span className="icon-tile"><Sprout /></span><h3>Focused on your crops</h3><p>Rice, wheat, maize, tomato, and potato—the crops at the heart of everyday farming in Bihar.</p></article></div><p className="text-xs text-muted-foreground flex items-center gap-2"><Leaf size={14} />Designed to be lightweight. No account needed, no complicated setup.</p>
  </main>;
}
