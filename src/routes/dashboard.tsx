import { pageMeta } from "@/lib/page-metadata";
import { useLanguage } from "@/components/language-provider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Leaf, ScanLine, Trash2, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/site-shell";
import { useCropRecords } from "@/hooks/use-crop-state";
import { deleteRecord } from "@/lib/records";
import { DATE_LOCALES } from "@/lib/language";
import { symptomLabel } from "@/lib/crop-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: pageMeta("/dashboard") }), component: Dashboard,
});

function Dashboard() {
  const { t, language } = useLanguage();
  const { records, selection, ready, refresh } = useCropRecords();
  return <main className="container-page page-main"><Breadcrumb current={t("Dashboard")} />
    <div className="section-top"><div><div className="eyebrow text-primary mb-3"><Sprout size={14} />{t("YOUR FIELD AT A GLANCE")}</div><h1 className="page-title">{t("Your farm dashboard.")}</h1><p className="page-subtitle">{t("Every observation is a step toward a healthier harvest.")}</p></div><Button asChild><Link to="/analyze"><ScanLine />{t("New crop check")}</Link></Button></div>
    <div className="stats-grid">
      <div className="stat-card"><div><p className="stat-label">{t("Total saved records")}</p><p className="stat-value">{ready ? records.length : "—"}</p><p className="stat-note">{t("Stored on this device")}</p></div><span className="icon-tile"><ClipboardList /></span></div>
      <div className="stat-card"><div><p className="stat-label">{t("Selected crop")}</p><p className="stat-value">{selection.crop ? t(selection.crop) : t("Not selected")}</p><p className="stat-note">{t("Your last crop selection")}</p></div><span className="icon-tile"><Leaf /></span></div>
      <div className="stat-card"><div><p className="stat-label">{t("AI analyses completed")}</p><p className="stat-value">{ready ? records.filter((r) => r.ai).length : "—"}</p><p className="stat-note">{t("Saved photo assessments")}</p></div><span className="icon-tile"><ScanLine /></span></div>
    </div>
    <section className="mt-10"><div className="section-top"><div><h2 className="section-heading text-2xl">{t("Recent crop records")}</h2><p className="section-description">{t("Your field observations, all in one place.")}</p></div><span className="status-badge"><ClipboardList size={12} />{t("Device storage")}</span></div>
      {!ready ? <p className="py-8 text-muted-foreground text-sm">{t("Loading your records…")}</p> : records.length === 0 ? <div className="empty-state"><span className="icon-tile"><Sprout /></span><h3>{t("Your next healthy harvest starts here.")}</h3><p>{t("No records yet. Start with a crop photo or a few symptoms.")}</p><Button asChild><Link to="/analyze">{t("Analyze my crop")} <ArrowRight /></Link></Button></div> : records.map((r) => <article key={r.id} className="record-row"><div className="record-main">{r.imageThumb ? <img src={r.imageThumb} alt={t("{crop} observation", { crop: t(r.crop) })} className="size-12 rounded-md object-cover" /> : <span className="icon-tile shrink-0"><Leaf /></span>}<div><h3>{t("Crop check: {crop}", { crop: t(r.crop) })}</h3><p>{new Date(r.createdAt).toLocaleDateString(DATE_LOCALES[language], { day: "numeric", month: "short", year: "numeric" })} · {r.symptoms.length ? r.symptoms.slice(0, 2).map((id) => t(symptomLabel(id))).join(", ") : t("Photo observation")}</p></div></div><div className="record-actions"><span className="status-badge">{r.ai ? t("AI analysis") : t("Checklist record")}</span><Button variant="ghost" asChild><Link to="/result/$id" params={{ id: r.id }}>{t("View")} <ArrowRight /></Link></Button><Button variant="ghost" size="icon" title={t("Delete record")} aria-label={t("Delete {crop} record", { crop: t(r.crop) })} onClick={() => { if (window.confirm(t("Delete this crop record from your device?"))) { deleteRecord(r.id); refresh(); } }}><Trash2 /></Button></div></article>)}
    </section>
    <p className="mt-6 text-xs text-muted-foreground leading-6">{t("Records are private to this browser and device. Clearing browser data will remove them. Photos are compressed to keep storage lightweight.")}</p>
  </main>;
}
