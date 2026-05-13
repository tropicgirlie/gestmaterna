"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/demo",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Case overview",
    exact: true,
  },
  {
    href: "/demo/case/demo-case-1",
    label: "Case 2025-0041",
    icon: FilePlus,
    description: "Postpartum HTN",
    exact: false,
  },
];

export function DemoSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex flex-col w-56 min-h-screen bg-[#2A2422] border-r border-white/10 shrink-0"
      aria-label="Demo navigation"
    >
      {/* Wordmark */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10">
        <Link href="/demo" className="block group">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl text-white tracking-tight">
              Materna
            </span>
            <span className="text-[10px] text-white/40 font-sans font-medium tracking-widest uppercase leading-none">
              Clinical
            </span>
          </div>
          <p className="text-[10px] text-[#B05C6B] mt-0.5 font-sans leading-tight font-semibold tracking-wide uppercase">
            Demo
          </p>
        </Link>
      </div>

      {/* Primary nav */}
      <nav className="flex-1 px-3 pt-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-sm text-sm transition-colors group",
                active
                  ? "bg-white/12 text-white"
                  : "text-white/55 hover:text-white/85 hover:bg-white/6"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  active ? "text-[#B05C6B]" : "text-white/40 group-hover:text-white/60"
                )}
              />
              <div className="flex-1 min-w-0">
                <span className="font-medium block">{item.label}</span>
                <span className="text-[10px] text-white/35 block">{item.description}</span>
              </div>
              {active && (
                <ChevronRight className="h-3 w-3 ml-auto text-white/30 shrink-0" />
              )}
            </Link>
          );
        })}

        {/* Demo cases label */}
        <div className="pt-4 pb-1 px-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/25">
            Demo cases
          </p>
        </div>

        {[
          { href: "/demo/case/demo-case-1", label: "CASE-2025-0041", sub: "Postpartum HTN", flag: "high" },
          { href: "/demo/case/demo-case-2", label: "CASE-2025-0038", sub: "Medication caution", flag: "high" },
          { href: "/demo/case/demo-case-3", label: "CASE-2025-0035", sub: "Infection / gap", flag: "moderate" },
        ].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-sm text-sm transition-colors group",
                active
                  ? "bg-white/12 text-white"
                  : "text-white/55 hover:text-white/85 hover:bg-white/6"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full shrink-0",
                  item.flag === "high" ? "bg-orange-400" : "bg-amber-400"
                )}
              />
              <div className="flex-1 min-w-0">
                <span className="font-mono text-xs font-medium block">{item.label}</span>
                <span className="text-[10px] text-white/35 block">{item.sub}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Disclaimer */}
      <div className="mx-3 mb-3 p-3 rounded-sm bg-white/5 border border-white/10">
        <div className="flex gap-2 items-start">
          <AlertTriangle className="h-3 w-3 text-amber-400/80 mt-0.5 shrink-0" />
          <p className="text-[10px] text-white/40 leading-relaxed">
            Decision support only. Does not replace clinical judgment.
          </p>
        </div>
      </div>

      {/* Sign in CTA */}
      <div className="border-t border-white/10 px-3 py-3">
        <Link
          href="/login"
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-sm text-xs font-medium border border-white/20 text-white/65 hover:text-white/90 hover:bg-white/8 transition-colors"
        >
          Sign in to your account
        </Link>
      </div>
    </aside>
  );
}
