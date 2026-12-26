"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
  AlertTriangle,
  Maximize2,
} from "lucide-react";

interface PlanLine {
  id: number;
  start: number;
  end: number;
  text: string;
  scene_type: string;
  beat: string;
  vision_note: string;
  reference_url: string;
  slow_zoom: boolean;
  aroll_interrupt: boolean;
}

interface CatalogItem {
  id: string;
  label: string;
  webUrl: string;
  obsidianPath: string;
}

interface CatalogGroup {
  id: string;
  title: string;
  items: CatalogItem[];
}

const SCENE_TYPES = [
  "01 - Regular A-Roll",
  "02 - Side A-Roll + Text/Anim",
  "03 - B-Roll + Text",
  "04 - Text-Centered (Text-Only)",
  "05 - One-Object Scene",
  "06 - Two-Object Scene",
  "07 - Multiple-Object Preview",
  "08 - Circular Field Showcase",
  "09 - Elemental Automation",
  "10 - Chapter Scene",
  "11A - Bar Graph",
  "11B - Line Graph",
  "11C - Pie Graph",
  "12 - UI Animation",
  "13 - Social Post / Profile UI",
];

const BEATS = [
  "Body - Unassigned",
  "Intro 1 - Confirm Thumbnail",
  "Intro 2 - Kill Doubts / Beliefs",
  "Intro 3 - Credits / Authority",
  "Intro 4 - Value Stack",
  "Intro 5 - Transition",
  "Loop 1 - Announce Problem",
  "Loop 2 - Tease Solution",
  "Loop 3 - Teach Value",
  "Loop 4 - Outcome + New Problem",
  "Chapter Card / Transition",
];

const STORAGE_KEY = "motion_studio_plan_glp1_part2_v1";

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
}

export default function LongFormPlannerPage() {
  const [title, setTitle] = useState("Dr Kaka - GLP-1 Deep Dive (Part 2)");
  const [lines, setLines] = useState<PlanLine[]>([]);
  const [catalog, setCatalog] = useState<CatalogGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<string>("Ready");
  const [filter, setFilter] = useState<"all" | "visual" | "aroll" | "streaks">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pickerLineId, setPickerLineId] = useState<number | null>(null);
  const [activeTabId, setActiveTabId] = useState<string>("tlc_1");
  const [pickerQuery, setPickerQuery] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [pRes, cRes] = await Promise.all([
          fetch("/plans/glp1-part2-plan.json", { cache: "no-store" }),
          fetch("/inspo/catalog.json", { cache: "no-store" }),
        ]);
        const baseline = await pRes.json();
        const catData = await cRes.json();
        if (!active) return;

        setCatalog(catData.groups || []);
        if (catData.groups?.length) {
          setActiveTabId(catData.groups[0].id);
        }

        // Load user browser overrides if present, else baseline committed JSON
        let loadedLines: PlanLine[] = baseline.lines || [];
        let loadedTitle: string = baseline.title || "Dr Kaka - GLP-1 Deep Dive (Part 2)";
        try {
          const cachedRaw = localStorage.getItem(STORAGE_KEY);
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw);
            if (Array.isArray(parsed?.lines) && parsed.lines.length === loadedLines.length) {
              loadedLines = parsed.lines;
              loadedTitle = parsed.title || loadedTitle;
              setSaveState("Restored from browser cache");
            }
          }
        } catch {}

        setTitle(loadedTitle);
        setLines(loadedLines);
      } catch (err) {
        console.error(err);
        setSaveState("Failed to load plan");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const persistPlan = (nextLines: PlanLine[], nextTitle: string) => {
    const payload = { title: nextTitle, lines: nextLines };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}

    setSaveState("Saving...");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch("/api/planner", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: "glp1-part2-plan", ...payload }),
        });
        const data = await res.json();
        if (data.ok) {
          setSaveState(
            data.diskSaved
              ? `Saved to disk · ${data.savedAt}`
              : `Saved in browser · ${data.savedAt}`
          );
        }
      } catch {
        setSaveState("Saved in browser");
      }
    }, 350);
  };

  const updateLine = <K extends keyof PlanLine>(id: number, key: K, val: PlanLine[K]) => {
    setLines((prev) => {
      const next = prev.map((line) => (line.id === id ? { ...line, [key]: val } : line));
      persistPlan(next, title);
      return next;
    });
  };

  const resetToCommittedBaseline = async () => {
    if (!confirm("Reset all edits back to the committed Dr. Kaka + Obsidian reference baseline?")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    const res = await fetch("/plans/glp1-part2-plan.json", { cache: "no-store" });
    const data = await res.json();
    setTitle(data.title || title);
    setLines(data.lines || []);
    setSaveState("Reset to committed baseline");
  };

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify({ title, lines }, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify({ title, lines }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "GLP1_Deep_Dive_Part2_plan.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const computed = useMemo(() => {
    let run = 0;
    let animCount = 0;
    let arollCount = 0;
    let streakCount = 0;
    let refCount = 0;

    const annotated = lines.map((line) => {
      const isAroll = line.scene_type.startsWith("01 -") || line.aroll_interrupt;
      if (isAroll) {
        arollCount++;
        run = 0;
      } else {
        animCount++;
        run++;
      }
      const warnStreak = run >= 3;
      if (warnStreak) streakCount++;
      if (line.reference_url) refCount++;
      return { ...line, isAroll, warnStreak };
    });

    const q = searchQuery.trim().toLowerCase();
    const visible = annotated.filter((item) => {
      if (filter === "visual" && item.scene_type.startsWith("01 -")) return false;
      if (filter === "aroll" && !item.isAroll) return false;
      if (filter === "streaks" && !item.warnStreak) return false;
      if (q) {
        const hay = `${item.id} ${item.text} ${item.vision_note} ${item.scene_type} ${item.beat}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return { visible, animCount, arollCount, streakCount, refCount };
  }, [lines, filter, searchQuery]);

  const activeGroup = useMemo(
    () => catalog.find((g) => g.id === activeTabId) || catalog[0],
    [catalog, activeTabId]
  );

  const filteredCatalogItems = useMemo(() => {
    if (!activeGroup) return [];
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return activeGroup.items;
    return activeGroup.items.filter(
      (it) => it.label.toLowerCase().includes(q) || it.obsidianPath.toLowerCase().includes(q)
    );
  }, [activeGroup, pickerQuery]);

  if (loading) {
    return (
      <div className="p-8 text-sm text-zinc-400">
        Loading Dr Kaka Long-Form Edit Planner & Obsidian references...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F0F3F7] pb-24">
      {/* Top Sticky Studio Header */}
      <div className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#090A0C]/95 backdrop-blur-md px-5 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg font-bold text-white tracking-tight">{title}</h1>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#155E47]/30 border border-[#155E47]/60 text-[#6ee7b7]">
                  {saveState}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-zinc-400">
                <span>Brand Locked:</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#F6F4EB] border border-white/20" />
                  Cream #F6F4EB
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#155E47] border border-white/20" />
                  Green #155E47
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#FF7B25] border border-white/20" />
                  Orange #FF7B25
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#0D3B2C] border border-white/20" />
                  Forest #0D3B2C
                </span>
                <span className="text-zinc-500">· Title Case Only · 16:9 Captions (`font 7.5`, `3–5w`)</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/design-sheet"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FF7B25] hover:bg-[#e86b1a] text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Stage 4: Intro Design Sheet
              </Link>
              <button
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#D4FF00]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy JSON"}
              </button>
              <button
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D4FF00] hover:bg-[#bfe600] text-black transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download plan.json
              </button>
              <button
                onClick={resetToCommittedBaseline}
                title="Reset browser edits back to repo baseline"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-400 hover:text-zinc-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Stats & Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ["all", `All Lines (${lines.length})`],
                  ["visual", `Visual & Motion (${lines.filter((l) => !l.scene_type.startsWith("01 -")).length})`],
                  ["aroll", `A-Roll Breathers (${computed.arollCount})`],
                  ["streaks", `3+ Streaks (${computed.streakCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                    filter === key
                      ? "bg-[#155E47] border-[#155E47] text-white"
                      : key === "streaks" && computed.streakCount > 0
                      ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
                      : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
              <span className="ml-2 text-xs text-zinc-400 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                <Layers className="w-3.5 h-3.5 text-[#FF7B25]" />
                Refs attached: <b className="text-white">{computed.refCount}</b>
              </span>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search script or notes..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#12151B] border border-white/[0.1] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4FF00]/50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Line-by-Line Cards */}
      <div className="max-w-[1440px] mx-auto px-5 py-5 space-y-3">
        {computed.visible.map((item) => (
          <div
            key={item.id}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-xl border p-4 transition-colors ${
              item.warnStreak
                ? "border-amber-500/60 bg-amber-950/10"
                : item.isAroll
                ? "border-white/[0.07] bg-[#0E1115]"
                : "border-white/[0.11] bg-[#12161C]"
            }`}
          >
            {/* Left Column: Controls, Vision Note & Attached Reference Preview */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={item.scene_type}
                  onChange={(e) => updateLine(item.id, "scene_type", e.target.value)}
                  className="bg-[#181C24] border border-white/[0.12] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4FF00]/50"
                >
                  {SCENE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  value={item.beat}
                  onChange={(e) => updateLine(item.id, "beat", e.target.value)}
                  className="bg-[#181C24] border border-white/[0.12] rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-[#D4FF00]/50"
                >
                  {BEATS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer select-none ml-1">
                  <input
                    type="checkbox"
                    checked={item.slow_zoom}
                    onChange={(e) => updateLine(item.id, "slow_zoom", e.target.checked)}
                    className="rounded accent-[#D4FF00]"
                  />
                  Slow zoom
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={item.aroll_interrupt}
                    onChange={(e) => updateLine(item.id, "aroll_interrupt", e.target.checked)}
                    className="rounded accent-[#155E47]"
                  />
                  A-roll interrupt
                </label>
              </div>

              <textarea
                value={item.vision_note}
                onChange={(e) => updateLine(item.id, "vision_note", e.target.value)}
                rows={2}
                placeholder="Vision note: describe what the viewer needs to see here..."
                className="w-full rounded-lg bg-[#181C24] border border-white/[0.1] px-3 py-2 text-xs text-zinc-100 leading-relaxed placeholder:text-zinc-500 focus:outline-none focus:border-[#FF7B25]/60"
              />

              {/* Reference Visual Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg bg-[#151921] border border-white/[0.08] p-2.5">
                {item.reference_url ? (
                  <div className="relative group shrink-0">
                    <img
                      src={item.reference_url}
                      alt={`Ref line ${item.id}`}
                      onClick={() => setLightboxUrl(item.reference_url)}
                      className="w-40 h-[90px] object-cover rounded-md border border-white/[0.12] cursor-zoom-in"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxUrl(item.reference_url)}
                      className="absolute bottom-1.5 right-1.5 p-1 rounded bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Expand reference"
                    >
                      <Maximize2 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-40 h-[90px] shrink-0 rounded-md border border-dashed border-white/[0.12] flex flex-col items-center justify-center text-[11px] text-zinc-500">
                    <ImageIcon className="w-4 h-4 mb-1 opacity-60" />
                    No Reference
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.reference_url}
                      onChange={(e) => updateLine(item.id, "reference_url", e.target.value)}
                      placeholder="Paste URL or click Pick Reference..."
                      className="flex-1 min-w-0 rounded-md bg-[#0E1116] border border-white/[0.09] px-2.5 py-1.5 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-[#D4FF00]/50"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPickerLineId(item.id);
                        setPickerQuery("");
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#155E47]/40 hover:bg-[#155E47]/70 border border-[#155E47]/60 text-white transition-colors"
                    >
                      <Sparkles className="w-3 h-3 text-[#D4FF00]" />
                      {item.reference_url ? "Swap Reference" : "Pick from Obsidian Canvas"}
                    </button>
                    {item.reference_url && (
                      <button
                        type="button"
                        onClick={() => updateLine(item.id, "reference_url", "")}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-white/[0.05] hover:bg-red-500/20 text-zinc-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Spoken Script Line & Metadata */}
            <div className="lg:col-span-5 rounded-lg bg-[#161A22] border border-white/[0.07] p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 mb-2">
                <span>
                  <b className="text-white">Line #{item.id}</b> · {formatTime(item.start)} –{" "}
                  {formatTime(item.end)}
                </span>
                {item.warnStreak ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium">
                    <AlertTriangle className="w-3 h-3" />
                    3+ anim streak — consider A-roll
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-[#FF7B25]/15 text-[#FF9D5C] font-medium">
                    {item.beat.split(" - ")[0]}
                  </span>
                )}
              </div>
              <p className="text-sm text-zinc-100 leading-relaxed">{item.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Obsidian Canvas Reference Picker Modal */}
      {pickerLineId !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-6xl max-h-[88vh] bg-[#12161C] border border-white/[0.12] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/[0.08]">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Choose Reference from Obsidian (`06-Tuan-Lee-By-Scene-Type.canvas`) — Line #{pickerLineId}
                </h2>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Click any visual layout frame to attach it as your scene reference (colors/fonts will follow Dr. Kaka&apos;s palette).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="Filter e.g. tlc_115..."
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-[#090A0C] border border-white/[0.12] text-xs text-white focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setPickerLineId(null)}
                  className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-1.5 px-5 py-2.5 border-b border-white/[0.06] bg-[#0D1014]">
              {catalog.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setActiveTabId(g.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors border ${
                    g.id === activeGroup?.id
                      ? "bg-[#155E47] border-[#155E47] text-white"
                      : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {g.title.replace(/\s*\(\d+\s*unique scenes\)/i, "")} ({g.items.length})
                </button>
              ))}
            </div>

            {/* Image Grid */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredCatalogItems.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => {
                    updateLine(pickerLineId, "reference_url", it.webUrl);
                    setPickerLineId(null);
                  }}
                  className="group text-left rounded-xl bg-[#181C24] border border-white/[0.08] hover:border-[#D4FF00] overflow-hidden transition-all"
                >
                  <div className="aspect-video w-full bg-black overflow-hidden">
                    <img
                      loading="lazy"
                      src={it.webUrl}
                      alt={it.label}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                    />
                  </div>
                  <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] text-zinc-300">
                    <span className="font-mono">{it.id}</span>
                    <span className="text-[10px] text-[#D4FF00] opacity-0 group-hover:opacity-100">
                      Select
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reference Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6 cursor-zoom-out"
        >
          <img
            src={lightboxUrl}
            alt="Reference preview"
            className="max-w-full max-h-full rounded-xl border border-white/[0.15] shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
