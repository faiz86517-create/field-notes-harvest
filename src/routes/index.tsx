import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, ScanLine, WifiOff, ClipboardList, ShieldCheck, Sprout, MapPin, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import fieldAsset from "@/assets/bihar_rice_fields.webp.asset.json";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "KisanMitra AI — Smarter Farming, Healthier Crops" },
    { name: "description", content: "Protect your crops with KisanMitra AI, a lightweight crop-health companion for Bihar farmers with offline symptom checklists and local crop records." },
    { property: "og:title", content: "KisanMitra AI — Smarter Farming, Healthier Crops" },
    { property: "og:description", content: "Practical crop-health guidance for Bihar farmers. Observe symptoms, save crop records, and find your next step." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <main>
      <section className="hero">
        <img src={fieldAsset.url} alt="Green rice fields stretching toward a rural tree line" className="hero-image" fetchPriority="high" />
        <div className="container-page hero-content">
          <div className="eyebrow hero-eyebrow"><Sprout size={15} />SMARTER FARMING, HEALTHIER CROPS</div>
          <h1>Protect Your<br />Crops with AI.</h1>
          <p className="hero-description">Your harvest matters. Meet KisanMitra AI, your crop-health companion—built for the farmers and fields of Bihar.</p>
          <div className="hero-buttons"><Button asChild variant="hero" size="lg"><Link to="/analyze"><ScanLine />Analyze My Crop<ArrowRight /></Link></Button><Button variant="heroOutline" size="lg" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>Explore Features</Button></div>
          <div className="hero-trust"><span><WifiOff size={15} />Offline-friendly</span><span><ShieldCheck size={15} />No account needed</span><span><Leaf size={15} />Made for Bihar’s farmers</span></div>
          <span className="local-caption"><MapPin size={13} />Rooted in Bihar. Growing together.</span>
        </div>
      </section>
      <section id="features" className="container-page home-section scroll-mt-6">
        <div className="section-top"><div><div className="eyebrow text-primary mb-3">A LITTLE SUPPORT. A HEALTHIER HARVEST.</div><h2 className="section-heading">Your field’s new companion.</h2></div><p className="section-description max-w-72">Simple tools. Practical guidance.<br />More confidence in every crop decision.</p></div>
        <div className="feature-grid">
          <article className="feature-card"><span className="icon-tile"><ScanLine /></span><h3>Check your crop’s health</h3><p>Choose your crop, add a photo, and record the symptoms you see. Take the first step toward understanding what’s wrong.</p><Link to="/analyze" className="feature-link">Start a crop check<ArrowRight size={14} /></Link></article>
          <article className="feature-card"><span className="icon-tile"><WifiOff /></span><h3>Weak signal? Keep going.</h3><p>Use the symptom checklist even without internet. Your observations stay on your phone, ready when you need them.</p><Link to="/analyze" className="feature-link">Open the checklist<ArrowRight size={14} /></Link></article>
          <article className="feature-card"><span className="icon-tile"><ClipboardList /></span><h3>Your records, in one place</h3><p>Keep track of your crop observations. Revisit saved records and share what you noticed with your local agricultural expert.</p><Link to="/dashboard" className="feature-link">View your dashboard<ArrowRight size={14} /></Link></article>
        </div>
      </section>
      <section className="process-section"><div className="container-page"><div className="section-top"><div><div className="eyebrow text-primary mb-3">FROM YOUR FIELD TO YOUR NEXT STEP</div><h2 className="section-heading">Three simple steps.</h2></div><span className="status-badge"><Check size={12} />Rice · Wheat · Maize · Tomato · Potato</span></div><div className="process-grid">
        <div className="process-item"><span className="step-number">01</span><div><h3>Choose & capture</h3><p>Select your crop and take a clear photo of the affected plant.</p></div></div>
        <div className="process-item"><span className="step-number">02</span><div><h3>Tell us what you see</h3><p>Check the symptoms you notice, from yellow leaves to unusual spots.</p></div></div>
        <div className="process-item"><span className="step-number">03</span><div><h3>Find your next step</h3><p>Save your observations and review general preventive guidance.</p></div></div>
      </div></div></section>
      <section className="offline-band"><div className="container-page offline-band-inner"><div className="flex items-start gap-4"><WifiOff size={26} className="text-primary shrink-0 mt-1" /><div><h3>Good farming doesn’t wait for good internet.</h3><p>Offline checklists are always ready. Add a photo while online for real AI crop-health guidance.</p></div></div><Button variant="outline" asChild><Link to="/analyze">Try the symptom checklist<ArrowRight /></Link></Button></div></section>
    </main>
  );
}
