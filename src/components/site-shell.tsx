import { Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowRight, Home, Leaf, LayoutDashboard, ScanLine, Info, Heart, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/use-crop-state";

export function Brand() {
  return <Link to="/" className="brand" aria-label="KisanMitra AI home"><span className="brand-mark"><Leaf size={24} strokeWidth={1.7} /></span><span className="brand-name">KisanMitra <span className="brand-ai">AI</span></span></Link>;
}

function NavLinks({ mobile = false }: { mobile?: boolean }) {
  return <>
    <Link to="/" className="nav-link" activeOptions={{ exact: true }}>{mobile && <Home />}Home</Link>
    <Link to="/analyze" className="nav-link">{mobile && <ScanLine />}Analyze Crop</Link>
    <Link to="/dashboard" className="nav-link">{mobile && <LayoutDashboard />}Dashboard</Link>
    <Link to="/about" className="nav-link">{mobile && <Info />}About</Link>
  </>;
}

export function SiteHeader() {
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
      <nav className="main-nav" aria-label="Main navigation"><NavLinks /></nav>
      <div className="header-actions">
        <span className="connection-label" role="status"><span className={`connection-dot ${online ? "" : "offline"}`} />{online ? "Online" : "Offline"}</span>
        <Button asChild className="get-started"><Link to="/analyze">Get started <ArrowRight /></Link></Button>
      </div>
    </div></header>
    <nav className="mobile-nav" aria-label="Mobile navigation"><NavLinks mobile /></nav>
    {!online && <div className="bg-amber-surface text-amber"><div className="container-page flex items-center gap-2 py-3 text-xs"><WifiOff size={15} />You’re offline. Your checklist and saved records are still available in this open app.</div></div>}
  </>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="container-page footer-inner">
    <span className="footer-motto"><Leaf size={16} />KisanMitra AI <span className="hidden sm:inline">— Smarter Farming, Healthier Crops.</span></span>
    <span className="flex items-center gap-1.5">Made for Bihar’s farmers <Heart size={12} /></span>
    <Link to="/about" className="hover:text-primary">Preliminary guidance. Always consult an expert.</Link>
  </div></footer>;
}

export function Breadcrumb({ current }: { current: string }) {
  return <div className="breadcrumb"><Link to="/" className="hover:text-primary">Home</Link><ArrowRight size={12} /><span>{current}</span></div>;
}
