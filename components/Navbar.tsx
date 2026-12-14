"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Film, Scissors, MessageSquareCode, LayoutGrid, Clapperboard, CheckSquare } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/",
      label: "Projects",
      icon: Film,
      active: pathname === "/" || pathname.startsWith("/project"),
    },
    {
      href: "/cutting-room",
      label: "Cutting Room",
      icon: Scissors,
      active: pathname.startsWith("/cutting-room"),
    },
    {
      href: "/captions",
      label: "Captions",
      icon: MessageSquareCode,
      active: pathname.startsWith("/captions"),
    },
    {
      href: "/storyboards",
      label: "Storyboards",
      icon: LayoutGrid,
      active: pathname.startsWith("/storyboards"),
    },
    {
      href: "/animations",
      label: "Animations",
      icon: Clapperboard,
      active: pathname.startsWith("/animations"),
    },
    {
      href: "/tasks",
      label: "Tasks",
      icon: CheckSquare,
      active: pathname.startsWith("/tasks"),
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#090A0C]/90 backdrop-blur-md border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#155E47]/40 border border-[#155E47]/60 flex items-center justify-center p-1 group-hover:border-[#D4FF00]/50 transition-colors overflow-hidden">
            <Image
              src="/logo.png"
              alt="Growithkeda"
              width={28}
              height={28}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="font-bold text-white text-sm tracking-tight">Growithkeda</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400">
              Studio
            </span>
          </div>
        </Link>

        {/* 5-Stage Assembly Line Navigation */}
        <nav className="flex items-center gap-1 p-1 rounded-xl bg-[#111318] border border-white/[0.06] overflow-x-auto scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  item.active
                    ? "bg-white/[0.1] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${item.active ? "text-[#D4FF00]" : "text-zinc-500"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Minimal Status Indicator */}
        <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-zinc-500 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Synced</span>
        </div>
      </div>
    </header>
  );
}
