import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Leaf, ScanLine, Trash2, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/site-shell";
import { useCropRecords } from "@/hooks/use-crop-state";
import { deleteRecord } from "@/lib/records";
import { symptomLabel } from "@/lib/crop-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Your Farm Dashboard | KisanMitra AI" }, { name: "description", content: "See crop observations and saved records stored locally on your device." },
    { property: "og:title", content: "Your Farm Dashboard | KisanMitra AI" }, { property: "og:description", content: "A simple overview of your crop-health records, available even with a weak connection." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: Dashboard,
});

function Dashboard() {
  const { records, selection, ready, refresh } = useCropRecords();
  return <main className="container-page page-main"><Breadcrumb current="Dashboard" />
    <div className="section-top"><div><div className="eyebrow text-primary mb-3"><Sprout size={14} />YOUR FIELD AT A GLANCE</div><h1 className="page-title">Your farm dashboard.</h1><p className="page-subtitle">Every observation is a step toward a healthier harvest.</p></div><Button asChild><Link to="/analyze"><ScanLine />New crop check</Link></Button></div>
    <div className="stats-grid">
      <div className="stat-card"><div><p className="stat-label">Total saved records</p><p className="stat-value">{ready ? records.length : "—"}</p><p className="stat-note">Stored on this device</p></div><span className="icon-tile"><ClipboardList /></span></div>
      <div className="stat-card"><div><p className="stat-label">Selected crop</p><p className="stat-value">{selection.crop ?? "Not selected"}</p><p className="stat-note">Your last crop selection</p></div><span className="icon-tile"><Leaf /></span></div>
      <div className="stat-card"><div><p className="stat-label">AI analyses completed</p><p className="stat-value">{ready ? records.filter((r) => r.ai).length : "—"}</p><p className="stat-note">Real AI is not connected yet</p></div><span className="icon-tile"><ScanLine /></span></div>
    </div>
    <section className="mt-10"><div className="section-top"><div><h2 className="section-heading text-2xl">Recent crop records</h2><p className="section-description">Your field observations, all in one place.</p></div><span className="status-badge"><ClipboardList size={12} />Device storage</span></div>
      {!ready ? <p className="py-8 text-muted-foreground text-sm">Loading your records…</p> : records.length === 0 ? <div className="empty-state"><span className="icon-tile"><Sprout /></span><h3>Your next healthy harvest starts here.</h3><p>No records yet. Start with a crop photo or a few symptoms.</p><Button asChild><Link to="/analyze">Analyze my crop <ArrowRight /></Link></Button></div> : records.map((r) => <article key={r.id} className="record-row"><div className="record-main">{r.imageThumb ? <img src={r.imageThumb} alt={`${r.crop} observation`} className="size-12 rounded-md object-cover" /> : <span className="icon-tile shrink-0"><Leaf /></span>}<div><h3>{r.crop} crop check</h3><p>{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {r.symptoms.length ? r.symptoms.slice(0, 2).map(symptomLabel).join(", ") : "Photo observation"}</p></div></div><div className="record-actions"><span className="status-badge">{r.ai ? "AI analysis" : "Checklist record"}</span><Button variant="ghost" asChild><Link to="/result/$id" params={{ id: r.id }}>View <ArrowRight /></Link></Button><Button variant="ghost" size="icon" title="Delete record" aria-label={`Delete ${r.crop} record`} onClick={() => { if (window.confirm("Delete this crop record from your device?")) { deleteRecord(r.id); refresh(); } }}><Trash2 /></Button></div></article>)}
    </section>
    <p className="mt-6 text-xs text-muted-foreground leading-6">Records are private to this browser and device. Clearing browser data will remove them. Photos are compressed to keep storage lightweight.</p>
  </main>;
}
