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
} from "lucide-react";
import type { EngineStatusInfo } from "@/lib/ai/providers/types";
import { listAudits } from "@/lib/store/audits";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [engine, setEngine] = useState<EngineStatusInfo | null>(null);
  const [latestAuditId, setLatestAuditId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/system")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: EngineStatusInfo | null) => {
        if (data) setEngine(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const audits = listAudits();
    setLatestAuditId(audits[0]?.id ?? null);
  }, [pathname]);

  const navItems = [
    { href: "/", label: "Overview", icon: LayoutDashboard, active: pathname === "/" },
    { href: "/workspace", label: "New Audit", icon: FilePlus2, active: pathname === "/workspace" },
    {
      href: latestAuditId ? `/audit/${latestAuditId}` : "/workspace",
      label: "Audit Workspace",
      icon: ClipboardCheck,
      active: pathname.startsWith("/audit/"),
      muted: !latestAuditId,
    },
    { href: "/status", label: "System & Guide", icon: Activity, active: pathname === "/status" },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#123B32] text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#17845B] text-white">
              <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold tracking-tight text-white">JalurHijau</div>
              <div className="text-[11px] text-emerald-200/75">Pre-Submission Audit</div>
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

        <nav className="mt-4 space-y-0.5 px-3" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  item.active
                    ? "bg-white/12 text-white"
                    : item.muted
                      ? "text-white/45 hover:bg-white/6 hover:text-white/80"
                      : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/status"
          onClick={() => setMobileOpen(false)}
          className="block rounded-md border border-white/12 bg-white/5 px-3 py-2.5 transition-colors hover:bg-white/10"
        >
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-emerald-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Engine Status</span>
          </div>
          <div className="mt-1 truncate text-[12px] font-medium text-white">
            {engine ? engine.activeLabel : "Checking engine..."}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-white/60">
            {engine?.providers.netra.configured
              ? "Netra Runtime Connected"
              : "Private Runtime Ready — Pending"}
          </div>
        </Link>
        <p className="mt-3 text-[10.5px] leading-relaxed text-white/45">
          Decision-support tool. Not affiliated with DJBC or CEISA.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="no-print hidden w-60 shrink-0 lg:fixed lg:inset-y-0 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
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

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Mobile header */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-[#E2E6E3] bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-[#1E2925] hover:bg-[#EFF2EF]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#123B32]">JalurHijau</span>
          </div>
          <Link
            href="/workspace"
            className="rounded-md bg-[#123B32] px-3 py-1.5 text-xs font-medium text-white"
          >
            New Audit
          </Link>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
