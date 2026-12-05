import { useLanguage } from "@/components/language-provider";
import { ScanLine, TriangleAlert, Check } from "lucide-react";
import type { AiResult } from "@/lib/records";

const LABELS = {
  possible_issue: "Possible health issue",
  no_visible_issue: "No visible issue identified",
  uncertain: "Assessment uncertain",
  unclear_image: "Clearer photo needed",
  not_crop: "Crop not visible",
};

export function DiagnosisCard({ result }: { result: AiResult }) {
  const { t } = useLanguage();
  const cautious = result.assessment === "uncertain" || result.assessment === "unclear_image" || result.assessment === "not_crop";
  return <article aria-label={t("AI crop assessment")} className="rounded-lg border border-border bg-card p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-primary text-sm font-semibold"><ScanLine size={19} />{t("AI photo assessment")}</span><span className="status-badge">{result.assessment ? t(LABELS[result.assessment]) : t("Preliminary")}</span></div>
    <h2 className="text-xl mt-5 leading-relaxed break-words">{result.issue}</h2>
    {result.uncertainty && <div className="mt-4 flex items-start gap-2 text-sm leading-7 text-muted-foreground">{cautious ? <TriangleAlert size={17} className="text-amber shrink-0 mt-1" /> : <ScanLine size={17} className="text-primary shrink-0 mt-1" />}<p>{result.uncertainty}</p></div>}
    {Boolean(result.visualObservations?.length) && <div className="mt-5 border-t border-border pt-5"><h3 className="text-sm">{t("Visual observations from your photo")}</h3><ul className="guidance-list">{result.visualObservations?.map((s, index) => <li key={`${index}-${s}`}><Check />{s}</li>)}</ul></div>}
    <p className="text-xs text-muted-foreground mt-5 leading-6">{t("Preliminary AI assessment, not a confirmed diagnosis. Numerical confidence is not shown because this model does not provide calibrated disease probabilities.")}</p>
  </article>;
}
