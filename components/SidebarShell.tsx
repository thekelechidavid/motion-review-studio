"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Film,
  Scissors,
  MessageSquareCode,
  LayoutGrid,
  Clapperboard,
  Palette,
  ImagePlus,
  FileText,
  ClipboardList,
  Sparkles,
  CheckSquare,
  Receipt,
  BarChart3,
  Users,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
}

const PROJECT_SUB_ITEMS: NavItem[] = [
  { href: "/", label: "All Projects", icon: Film, matchExact: true },
  { href: "/cutting-room", label: "Cutting Room", icon: Scissors },
  { href: "/captions", label: "Captions", icon: MessageSquareCode },
  { href: "/storyboards", label: "Storyboards", icon: LayoutGrid },
  { href: "/planner", label: "Long-Form Planner", icon: ClipboardList },
  { href: "/design-sheet", label: "Intro Design Sheet", icon: Sparkles },
  { href: "/animations", label: "Animations", icon: Clapperboard },
  { href: "/thumbnails", label: "Thumbnail Studio", icon: ImagePlus },
  { href: "/graphic-design", label: "Graphic Design", icon: Palette },
  { href: "/scripts", label: "Scripts", icon: FileText },
];

const WORKSPACE_ITEMS: NavItem[] = [
  { href: "/crm", label: "CRM", icon: Users },
  { href: "/moodboards", label: "Moodboards", icon: Sparkles },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/invoices", label: "Invoices", icon: Receipt },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function SidebarShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, matchExact?: boolean) => {
    if (matchExact) return pathname === "/" || pathname.startsWith("/project");
    return pathname.startsWith(href);
  };

  const currentLabel =
    [...PROJECT_SUB_ITEMS, ...WORKSPACE_ITEMS].find((item) =>
      isActive(item.href, item.matchExact)
    )?.label || "Studio";

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between py-4 px-3 select-none">
      <div className="space-y-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2 group"
        >
          <div className="w-7 h-7 rounded-lg bg-[#155E47]/40 border border-[#155E47]/60 flex items-center justify-center p-1 group-hover:border-[#D4FF00]/50 transition-colors overflow-hidden">
            <Image
              src="/logo.png"
              alt="Growithkeda"
              width={24}
              height={24}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-white text-sm tracking-tight">Growithkeda</span>
            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400">
              OS
            </span>
          </div>
        </Link>

        {/* Projects Section */}
        <div className="space-y-1">
          <button
            onClick={() => setProjectsOpen(!projectsOpen)}
            className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <span>Projects</span>
            {projectsOpen ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </button>

          {projectsOpen && (
            <div className="space-y-0.5">
              {PROJECT_SUB_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.matchExact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-[#D4FF00]" : "text-zinc-500"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Agency Operations Section */}
        <div className="space-y-1">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Workspace
          </div>
          <div className="space-y-0.5">
            {WORKSPACE_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-white/[0.09] text-white"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#D4FF00]" : "text-zinc-500"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Status */}
      <div className="px-2 pt-4 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Synced
        </span>
        <span className="text-[10px] text-zinc-600">v2.0</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F0F3F7] flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block w-56 shrink-0 bg-[#0B0C0F] border-r border-white/[0.07] sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#0B0C0F] border-r border-white/[0.08] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-zinc-400 hover:text-white"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Minimal Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 h-12 bg-[#090A0C]/90 backdrop-blur-md border-b border-white/[0.06] px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg bg-[#111318] border border-white/[0.06] text-zinc-300"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-zinc-400">{currentLabel}</span>
          </div>

          <div className="text-[11px] text-zinc-500 hidden sm:block">
            motionstudio.growithkeda.com
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
