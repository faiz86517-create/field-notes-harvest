import { pageMeta } from "@/lib/page-metadata";
import { useLanguage } from "@/components/language-provider";
import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, ScanLine, WifiOff, ClipboardList, ShieldCheck, Sprout, MapPin, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import fieldAsset from "@/assets/bihar_rice_fields.webp.asset.json";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta("/") }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  const { t } = useLanguage();
  return (
    <main>
      <section className="hero">
        <img src={fieldAsset.url} alt={t("Green rice fields stretching toward a rural tree line")} className="hero-image" fetchPriority="high" />
        <div className="container-page hero-content">
          <div className="eyebrow hero-eyebrow"><Sprout size={15} />{t("SMARTER FARMING, HEALTHIER CROPS")}</div>
          <h1>{t("Protect Your")}<br />{t("Crops with AI.")}</h1>
          <p className="hero-description">{t("Your harvest matters. Meet KisanMitra AI, your crop-health companion—built for the farmers and fields of Bihar.")}</p>
          <div className="hero-buttons"><Button asChild variant="hero" size="lg"><Link to="/analyze"><ScanLine />{t("Analyze My Crop")}<ArrowRight /></Link></Button><Button variant="heroOutline" size="lg" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>{t("Explore Features")}</Button></div>
          <div className="hero-trust"><span><WifiOff size={15} />{t("Offline-friendly")}</span><span><ShieldCheck size={15} />{t("No account needed")}</span><span><Leaf size={15} />{t("Made for Bihar’s farmers")}</span></div>
          <span className="local-caption"><MapPin size={13} />{t("Rooted in Bihar. Growing together.")}</span>
        </div>
      </section>
      <section id="features" className="container-page home-section scroll-mt-6">
        <div className="section-top"><div><div className="eyebrow text-primary mb-3">{t("A LITTLE SUPPORT. A HEALTHIER HARVEST.")}</div><h2 className="section-heading">{t("Your field’s new companion.")}</h2></div><p className="section-description max-w-72">{t("Simple tools. Practical guidance.")}<br />{t("More confidence in every crop decision.")}</p></div>
        <div className="feature-grid">
          <article className="feature-card"><span className="icon-tile"><ScanLine /></span><h3>{t("Check your crop’s health")}</h3><p>{t("Choose your crop, add a photo, and record the symptoms you see. Take the first step toward understanding what’s wrong.")}</p><Link to="/analyze" className="feature-link">{t("Start a crop check")}<ArrowRight size={14} /></Link></article>
          <article className="feature-card"><span className="icon-tile"><WifiOff /></span><h3>{t("Weak signal? Keep going.")}</h3><p>{t("Use the symptom checklist even without internet. Your observations stay on your phone, ready when you need them.")}</p><Link to="/analyze" className="feature-link">{t("Open the checklist")}<ArrowRight size={14} /></Link></article>
          <article className="feature-card"><span className="icon-tile"><ClipboardList /></span><h3>{t("Your records, in one place")}</h3><p>{t("Keep track of your crop observations. Revisit saved records and share what you noticed with your local agricultural expert.")}</p><Link to="/dashboard" className="feature-link">{t("View your dashboard")}<ArrowRight size={14} /></Link></article>
        </div>
      </section>
      <section className="process-section"><div className="container-page"><div className="section-top"><div><div className="eyebrow text-primary mb-3">{t("FROM YOUR FIELD TO YOUR NEXT STEP")}</div><h2 className="section-heading">{t("Three simple steps.")}</h2></div><span className="status-badge"><Check size={12} />{t("Rice · Wheat · Maize · Tomato · Potato")}</span></div><div className="process-grid">
        <div className="process-item"><span className="step-number">01</span><div><h3>{t("Choose & capture")}</h3><p>{t("Select your crop and take a clear photo of the affected plant.")}</p></div></div>
        <div className="process-item"><span className="step-number">02</span><div><h3>{t("Tell us what you see")}</h3><p>{t("Check the symptoms you notice, from yellow leaves to unusual spots.")}</p></div></div>
        <div className="process-item"><span className="step-number">03</span><div><h3>{t("Find your next step")}</h3><p>{t("Save your observations and review general preventive guidance.")}</p></div></div>
      </div></div></section>
      <section className="offline-band"><div className="container-page offline-band-inner"><div className="flex items-start gap-4"><WifiOff size={26} className="text-primary shrink-0 mt-1" /><div><h3>{t("Good farming doesn’t wait for good internet.")}</h3><p>{t("Offline checklists are always ready. Add a photo while online for real AI crop-health guidance.")}</p></div></div><Button variant="outline" asChild><Link to="/analyze">{t("Try the symptom checklist")}<ArrowRight /></Link></Button></div></section>
    </main>
  );
}
