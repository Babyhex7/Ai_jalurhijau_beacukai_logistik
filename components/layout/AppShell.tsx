"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FilePlus2,
  ClipboardCheck,
  Activity,
  Menu,
  X,
  ShieldCheck,
  Home,
} from "lucide-react";
import type { EngineStatusInfo } from "@/lib/ai/providers/types";
import { useAudits } from "@/lib/store/audits";
import { useT } from "@/lib/i18n";
import { LangToggle } from "@/components/ui/LangToggle";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useT();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [engine, setEngine] = useState<EngineStatusInfo | null>(null);
  const audits = useAudits();
  const latestAuditId = audits[0]?.id ?? null;

  useEffect(() => {
    fetch("/api/system")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: EngineStatusInfo | null) => {
        if (data) setEngine(data);
      })
      .catch(() => {});
  }, []);

  // Public landing page renders its own clean full-width layout without app sidebar.
  if (pathname === "/") {
    return <>{children}</>;
  }

  const navItems = [
    { href: "/overview", label: t("Ringkasan", "Overview"), icon: LayoutDashboard, active: pathname === "/overview" },
    { href: "/workspace", label: t("Audit Baru", "New Audit"), icon: FilePlus2, active: pathname === "/workspace" },
    {
      href: latestAuditId ? `/audit/${latestAuditId}` : "/workspace",
      label: t("Hasil Audit", "Audit Workspace"),
      icon: ClipboardCheck,
      active: pathname.startsWith("/audit/"),
      muted: !latestAuditId,
    },
    { href: "/status", label: t("Mesin & Panduan", "System & Guide"), icon: Activity, active: pathname === "/status" },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0E322A] text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10B981] text-[#07221B] shadow-xs">
              <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.4} />
            </span>
            <div className="leading-tight">
              <div className="text-[15px] font-bold tracking-tight text-white">JalurHijau</div>
              <div className="text-[11px] text-emerald-300/80">
                {t("Audit Pra-PIB", "Pre-Submission Audit")}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 space-y-1 px-3" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  item.active
                    ? "bg-[#10B981]/18 text-emerald-200 ring-1 ring-[#10B981]/30"
                    : item.muted
                      ? "text-white/40 hover:bg-white/6 hover:text-white/80"
                      : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${item.active ? "text-[#10B981]" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 px-3">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px] text-white/55 transition-colors hover:bg-white/6 hover:text-white/85"
          >
            <Home className="h-3.5 w-3.5" />
            <span>{t("Halaman Utama", "Back to Landing")}</span>
          </Link>
        </div>
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-white/60">{t("Bahasa", "Language")}</span>
          <LangToggle dark />
        </div>

        <Link
          href="/status"
          onClick={() => setMobileOpen(false)}
          className="block rounded-lg border border-white/12 bg-white/5 px-3 py-2.5 transition-colors hover:bg-white/10"
        >
          <div className="flex items-center gap-2 text-[11px] font-medium text-emerald-300/90">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            <span>{t("Status Mesin", "Engine Status")}</span>
          </div>
          <div className="mt-1 truncate text-[12px] font-medium text-white">
            {engine ? engine.activeLabel : t("Memeriksa mesin…", "Checking engine…")}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-white/60">
            {engine?.providers.netra.configured
              ? "Netra Runtime Connected"
              : t("Private Runtime Siap — Pending", "Private Runtime Ready — Pending")}
          </div>
        </Link>
        <p className="text-[10.5px] leading-relaxed text-white/45">
          {t(
            "Alat bantu verifikasi. Tidak terafiliasi dengan DJBC atau CEISA.",
            "Decision-support tool. Not affiliated with DJBC or CEISA.",
          )}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="no-print hidden w-60 shrink-0 lg:fixed lg:inset-y-0 lg:block">
        {SidebarContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-xl">{SidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-black/40"
            aria-label="Close menu overlay"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#DCE6E0] bg-white/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-[#13221D] hover:bg-[#EAF3EE]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-1.5 text-sm font-bold text-[#0E322A]">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-[#10B981] text-[#07221B]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </span>
              JalurHijau
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <Link
              href="/workspace"
              className="rounded-md bg-[#0E322A] px-3 py-1.5 text-xs font-medium text-white"
            >
              {t("Audit Baru", "New Audit")}
            </Link>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
