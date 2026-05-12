"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus,
  Settings,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Case overview",
  },
  {
    href: "/cases/new",
    label: "New Review",
    icon: FilePlus,
    description: "Submit a case",
  },
];

const SECONDARY_NAV = [
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex flex-col w-56 min-h-screen bg-materna-dark border-r border-materna-dark/60 shrink-0"
      aria-label="Main navigation"
    >
      {/* Wordmark */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10">
        <Link href="/dashboard" className="block group">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl text-white tracking-tight">
              Materna
            </span>
            <span className="text-[10px] text-white/40 font-sans font-medium tracking-widest uppercase leading-none">
              Clinical
            </span>
          </div>
          <p className="text-[10px] text-white/30 mt-0.5 font-sans leading-tight">
            Maternal risk review
          </p>
        </Link>
      </div>

      {/* Primary nav */}
      <nav className="flex-1 px-3 pt-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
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
                  active ? "text-materna-rose" : "text-white/40 group-hover:text-white/60"
                )}
              />
              <span className="font-medium">{item.label}</span>
              {active && (
                <ChevronRight className="h-3 w-3 ml-auto text-white/30" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Disclaimer banner */}
      <div className="mx-3 mb-3 p-3 rounded-sm bg-white/5 border border-white/10">
        <div className="flex gap-2 items-start">
          <AlertTriangle className="h-3 w-3 text-amber-400/80 mt-0.5 shrink-0" />
          <p className="text-[10px] text-white/40 leading-relaxed">
            Decision support only. Does not replace clinical judgment.
          </p>
        </div>
      </div>

      {/* Secondary nav */}
      <div className="border-t border-white/10 px-3 py-3 space-y-0.5">
        {SECONDARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-sm text-sm transition-colors",
                active
                  ? "bg-white/12 text-white"
                  : "text-white/45 hover:text-white/75 hover:bg-white/6"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
