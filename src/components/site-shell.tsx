import { useLanguage } from "@/components/language-provider";
import { Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowRight, Home, Leaf, LayoutDashboard, ScanLine, Info, Heart, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/use-crop-state";
import { LanguageSelector } from "@/components/language-selector";

export function Brand() {
  const { t } = useLanguage();
  return <Link to="/" className="brand" aria-label={t("KisanMitra AI home")}><span className="brand-mark"><Leaf size={24} strokeWidth={1.7} /></span><span className="brand-name">{t("KisanMitra")} <span className="brand-ai">AI</span></span></Link>;
}

function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const { t } = useLanguage();
  return <>
    <Link to="/" className="nav-link" activeOptions={{ exact: true }}>{mobile && <Home />}{t("Home")}</Link>
    <Link to="/analyze" className="nav-link">{mobile && <ScanLine />}{t("Analyze Crop")}</Link>
    <Link to="/dashboard" className="nav-link">{mobile && <LayoutDashboard />}{t("Dashboard")}</Link>
    <Link to="/about" className="nav-link">{mobile && <Info />}{t("About")}</Link>
  </>;
}

export function SiteHeader() {
  const { t, storageWarning } = useLanguage();
  const online = useOnline();
  const router = useRouter();
  useEffect(() => {
    if (!online) return;
    // Warm local-only pages while connected so losing signal does not require a new page download.
    void Promise.all([
      router.preloadRoute({ to: "/analyze" }),
      router.preloadRoute({ to: "/dashboard" }),
      router.preloadRoute({ to: "/about" }),
      router.preloadRoute({ to: "/result/$id", params: { id: "offline-ready" } }),
    ]).catch(() => {});
  }, [online, router]);
  return <>
    <header className="site-header"><div className="container-page header-inner">
      <Brand />
      <nav className="main-nav" aria-label={t("Main navigation")}><NavLinks /></nav>
      <div className="header-actions">
        <LanguageSelector />
        <span className="connection-label" role="status"><span className={`connection-dot ${online ? "" : "offline"}`} />{online ? t("Online") : t("Offline")}</span>
        <Button asChild className="get-started"><Link to="/analyze">{t("Get started")} <ArrowRight /></Link></Button>
      </div>
    </div></header>
    <nav className="mobile-nav" aria-label={t("Mobile navigation")}><NavLinks mobile /></nav>
    {storageWarning && <p role="status" className="container-page py-3 text-sm text-amber">{t("Language is changed for this visit, but could not be remembered on this device.")}</p>}
    {!online && <div className="bg-amber-surface text-amber"><div className="container-page flex items-center gap-2 py-3 text-xs"><WifiOff size={15} />{t("You’re offline. Your checklist and saved records are still available in this open app.")}</div></div>}
  </>;
}

export function SiteFooter() {
  const { t } = useLanguage();
  return <footer className="site-footer"><div className="container-page footer-inner">
    <span className="footer-motto"><Leaf size={16} />{t("KisanMitra AI")} <span className="hidden sm:inline">{t("— Smarter Farming, Healthier Crops.")}</span></span>
    <span className="flex items-center gap-1.5">{t("Made for Bihar’s farmers")} <Heart size={12} /></span>
    <Link to="/about" className="hover:text-primary">{t("Preliminary guidance. Always consult an expert.")}</Link>
  </div></footer>;
}

export function Breadcrumb({ current }: { current: string }) {
  const { t } = useLanguage();
  return <div className="breadcrumb"><Link to="/" className="hover:text-primary">{t("Home")}</Link><ArrowRight size={12} /><span>{current}</span></div>;
}
