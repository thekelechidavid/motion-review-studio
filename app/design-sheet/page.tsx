"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Sparkles, Layers } from "lucide-react";

type OptionKey = "A" | "B" | "C" | "D";

interface BeatSpec {
  lineId: number;
  timeRange: string;
  beatLabel: string;
  sceneType: string;
  spoken: string;
  refImg: string;
  refLabel: string;
  options: {
    key: OptionKey;
    title: string;
    recommended?: boolean;
    rationale: string;
  }[];
}

const INTRO_BEATS: BeatSpec[] = [
  {
    lineId: 1,
    timeRange: "0:00.0 – 0:05.8",
    beatLabel: "Intro 1 · Confirm Thumbnail",
    sceneType: "02 - Side A-Roll + Text/Anim",
    spoken: "Now if you're on the GLP-1, how can you best get the value from it before I go there...",
    refImg: "/inspo/tlc/tlc_160.jpg",
    refLabel: "tlc_160 (Side A-Roll Split)",
    options: [
      {
        key: "A",
        title: "50/50 Editorial Split (Cream Canvas)",
        recommended: true,
        rationale: "Matches tlc_160 balance on Warm Clinic Cream (#F6F4EB): framed Dr. Kaka left + unboxed Deep Green Title Case stack right + curved #FF7B25 arc.",
      },
      {
        key: "B",
        title: "Wide A-Roll + Translucent Cream Panel",
        rationale: "Keeps Dr. Kaka larger (62% frame) with a floating warm editorial card on the right leaving lower-third captions open.",
      },
      {
        key: "C",
        title: "Deep Forest Contrast Split (#0D3B2C)",
        rationale: "Opens with rich Deep Clinic Forest (#0D3B2C) behind crisp white/orange Title Case typography for high contrast against her bright blouse.",
      },
      {
        key: "D",
        title: "Asymmetric Left Cameo + Unboxed Top Stack",
        rationale: "Gives maximum horizontal breathing room to the hook statement while anchoring Dr. Kaka cleanly at bottom-left.",
      },
    ],
  },
  {
    lineId: 2,
    timeRange: "0:05.8 – 0:10.1",
    beatLabel: "Intro 2 · Kill Doubts / Hook Tension",
    sceneType: "04 - Text-Centered (Text-Only)",
    spoken: "I must actually talk about the other things: if you're on the GLP-1, you will lose muscle...",
    refImg: "/inspo/tlc/tlc_061.jpg",
    refLabel: "tlc_061 (Your Pick · Organic Flowing Curves)",
    options: [
      {
        key: "A",
        title: "Warm Cream + Flowing #FF7B25 Curves",
        recommended: true,
        rationale: "Direct Dr. Kaka adaptation of tlc_061: Warm Cream (#F6F4EB), sweeping organic orange Bézier ribbons, and isolated 'Muscle' on its own line.",
      },
      {
        key: "B",
        title: "Deep Forest (#0D3B2C) Polarity Flip",
        rationale: "Same tlc_061 sweeping curves on Deep Clinic Forest (#0D3B2C) with bright Cream & #FF7B25 emphasis to break visual polarity after Line 1.",
      },
      {
        key: "C",
        title: "Left Typographic + Organic Muscle Arcs",
        rationale: "2-column clinical split: Title Case statement on left paired with subtle orange muscle-fiber curves on right.",
      },
      {
        key: "D",
        title: "Minimal Editorial Ribbon & Playfair Italic",
        rationale: "Ultra-calm layout pairing bold Deep Green headline with large Playfair Display Italic 'Muscle' crossed gently by an organic cream/orange arc.",
      },
    ],
  },
  {
    lineId: 4,
    timeRange: "0:14.5 – 0:19.6",
    beatLabel: "Loop 1 · The Cast Analogy Begins",
    sceneType: "05 - One-Object Scene",
    spoken: "It's like this: GLP-1 is like a cast when you break your bone. God forbid you have a fracture...",
    refImg: "/inspo/tlc/tlc_010.jpg",
    refLabel: "tlc_010 (Single Figure + Organic Curved Arrows)",
    options: [
      {
        key: "A",
        title: "Centered Fracture Vector + Curved #FF7B25 Arrow",
        recommended: true,
        rationale: "Pure tlc_010 focus: clean flat-vector fractured bone centered on #F6F4EB with organic Playfair Italic note + curved orange arrow pointing at the break.",
      },
      {
        key: "B",
        title: "2-Column Clinic Breakdown",
        rationale: "Left unboxed Title Case stack ('Like A Cast On A Broken Bone') + right vector cast illustration with warm #FFFFFF card shadow.",
      },
      {
        key: "C",
        title: "Deep Forest Inset Card (#0D3B2C + #FFFFFF)",
        rationale: "Crisp anatomical cream-line bone diagram framed inside a rounded Deep Forest inset on Warm Clinic Cream.",
      },
      {
        key: "D",
        title: "Diagonal Macro Cast Focus",
        rationale: "High-breathing-room minimal cast silhouette with a single clean #FF7B25 highlight ring around the healing gap (zero neon AI halos).",
      },
    ],
  },
  {
    lineId: 5,
    timeRange: "0:19.6 – 0:23.1",
    beatLabel: "Loop 3 · Hospital Stabilization Steps",
    sceneType: "09 - Elemental Automation",
    spoken: "...go to the hospital, they are either gonna do surgery to put pins or they are going to put POP or bandage...",
    refImg: "/inspo/tlc/tlc_001.jpg",
    refLabel: "tlc_001 (Horizontal Step Cards · Rectangular Badges)",
    options: [
      {
        key: "A",
        title: "3 Rounded Cards (01–03 Rectangular Badges)",
        recommended: true,
        rationale: "Honors both tlc_001 and EDIT_NOTES anti-slop law: #FFFFFF cards with #155E47 borders + crisp rectangular '01–03' tabs ('Surgery', 'Pins', 'POP / Cast').",
      },
      {
        key: "B",
        title: "Icon-First Cards + Hand-Drawn Orange Connectors",
        rationale: "Progressive left-to-right cards linked by organic animated #FF7B25 stroke-dashoffset arrows.",
      },
      {
        key: "C",
        title: "Deep Forest Cards (#0D3B2C) + Warm Cream Strip",
        rationale: "Higher-contrast Deep Green/Forest cards popping sequentially (80ms stagger) with bright #FF7B25 step headers.",
      },
      {
        key: "D",
        title: "Split Step Stack + Hospital Cast Emblem",
        rationale: "Compact vertical 3-step progression on left balanced by a single cohesive wrapped-cast vector graphic on right.",
      },
    ],
  },
];

const STORAGE_KEY = "motion_studio_intro_design_sheet_v1";

function RenderCardPreview({ lineId, opt }: { lineId: number; opt: OptionKey }) {
  // Exact 16:9 Dr. Kaka Brand renders (#F6F4EB, #155E47, #FF7B25, #0D3B2C, Title Case, Empty Header Line)
  if (lineId === 1) {
    const isDark = opt === "C";
    const bg = isDark ? "#0D3B2C" : "#F6F4EB";
    const ink = isDark ? "#FAF8F2" : "#155E47";
    const borderCol = isDark ? "rgba(250,248,242,0.16)" : "rgba(21,94,71,0.16)";

    if (opt === "B") {
      return (
        <div className="relative w-full aspect-video overflow-hidden bg-[#F6F4EB] text-[#155E47]">
          <img
            src="/plans/glp1_p2_aroll_intro.jpg"
            alt="Dr Kaka frame"
            className="absolute inset-y-0 left-0 w-[68%] h-full object-cover"
          />
          <div
            className="absolute inset-y-0 right-0 w-[46%] flex flex-col justify-center px-6"
            style={{ background: "linear-gradient(90deg, rgba(246,244,235,0) 0%, #F6F4EB 22%, #F6F4EB 100%)" }}
          >
            <div className="text-[11px] italic text-[#FF7B25]" style={{ fontFamily: "'Playfair Display', serif" }}>
              Clinical Guide
            </div>
            <div className="text-[17px] font-extrabold leading-tight mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
              Getting The Best Value From{" "}
              <span className="text-[#FF7B25]">GLP-1</span>
            </div>
          </div>
          <div className="absolute top-[7%] inset-x-[6%] border-b" style={{ borderColor: borderCol }} />
        </div>
      );
    }

    if (opt === "D") {
      return (
        <div className="relative w-full aspect-video overflow-hidden bg-[#F6F4EB] text-[#155E47] p-5 flex flex-col justify-between">
          <div className="w-full border-b pt-1" style={{ borderColor: borderCol }} />
          <div className="grid grid-cols-12 items-center gap-3 flex-1">
            <div className="col-span-5 self-end pb-1">
              <img
                src="/plans/glp1_p2_aroll_intro.jpg"
                alt="Dr Kaka cameo"
                className="w-full aspect-video object-cover rounded-xl border-2 border-[#155E47]/20 shadow-md"
              />
            </div>
            <div className="col-span-7 pl-2">
              <div className="text-[11px] italic text-[#FF7B25]" style={{ fontFamily: "'Playfair Display', serif" }}>
                What Most People Miss
              </div>
              <div className="text-[18px] font-extrabold leading-[1.12] mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
                How To Get Real{" "}
                <span className="text-[#FF7B25] underline decoration-[#FF7B25]/60 underline-offset-4">Value</span> From GLP-1
              </div>
            </div>
          </div>
          <div className="h-3" />
        </div>
      );
    }

    return (
      <div
        className="relative w-full aspect-video overflow-hidden p-5 flex flex-col justify-between"
        style={{ backgroundColor: bg, color: ink }}
      >
        <div className="w-full border-b pt-1" style={{ borderColor: borderCol }} />
        <div className="grid grid-cols-12 items-center gap-4 flex-1 px-1">
          <div className="col-span-6">
            <img
              src="/plans/glp1_p2_aroll_intro.jpg"
              alt="Dr Kaka"
              className="w-full aspect-[4/3] object-cover rounded-xl shadow-md"
              style={{ border: `2px solid ${isDark ? "rgba(255,123,37,0.45)" : "rgba(21,94,71,0.18)"}` }}
            />
          </div>
          <div className="col-span-6 flex flex-col justify-center">
            <span className="text-[11px] italic text-[#FF7B25]" style={{ fontFamily: "'Playfair Display', serif" }}>
              Dr. Kaka Explains
            </span>
            <h4 className="text-[16px] font-extrabold leading-[1.15] mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
              Getting The Best{" "}
              <span className="text-[#FF7B25]">Value</span> From GLP-1
            </h4>
            <svg viewBox="0 0 120 20" className="w-24 h-4 mt-1.5">
              <path d="M4 14 Q 55 2, 112 10" fill="none" stroke="#FF7B25" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div className="h-2" />
      </div>
    );
  }

  if (lineId === 2) {
    const isDark = opt === "B";
    const bg = isDark ? "#0D3B2C" : "#F6F4EB";
    const ink = isDark ? "#FAF8F2" : "#155E47";
    const borderCol = isDark ? "rgba(250,248,242,0.16)" : "rgba(21,94,71,0.14)";

    if (opt === "C") {
      return (
        <div className="relative w-full aspect-video overflow-hidden bg-[#F6F4EB] text-[#155E47] p-5 flex flex-col justify-between">
          <div className="w-full border-b pt-1" style={{ borderColor: borderCol }} />
          <div className="grid grid-cols-12 items-center gap-3 flex-1 px-2">
            <div className="col-span-7">
              <div className="text-[11px] italic text-[#FF7B25]" style={{ fontFamily: "'Playfair Display', serif" }}>
                What Happens First
              </div>
              <div className="text-[17px] font-extrabold leading-tight mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
                On GLP-1, You Will Lose
              </div>
              <div className="text-[22px] font-extrabold text-[#FF7B25] leading-none mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
                Muscle
              </div>
            </div>
            <div className="col-span-5 flex items-center justify-center">
              <svg viewBox="0 0 120 90" className="w-full h-24">
                <path d="M12 70 C 35 18, 75 82, 108 20" fill="none" stroke="#FF7B25" strokeWidth="3" strokeLinecap="round" />
                <path d="M16 54 C 42 10, 78 68, 105 38" fill="none" stroke="#155E47" strokeWidth="2" strokeDasharray="4 4" />
              </svg>
            </div>
          </div>
          <div className="h-2" />
        </div>
      );
    }

    if (opt === "D") {
      return (
        <div className="relative w-full aspect-video overflow-hidden bg-[#F6F4EB] text-[#155E47] p-5 flex flex-col justify-between">
          <div className="w-full border-b pt-1" style={{ borderColor: borderCol }} />
          <div className="relative flex-1 flex flex-col items-center justify-center text-center">
            <svg viewBox="0 0 320 120" className="absolute inset-0 w-full h-full pointer-events-none opacity-45">
              <path d="M10 95 C 90 10, 220 110, 310 25" fill="none" stroke="#FF7B25" strokeWidth="2" />
            </svg>
            <div className="text-[15px] font-bold" style={{ fontFamily: "Poppins, sans-serif" }}>
              GLP-1 Costs More Than Fat
            </div>
            <div className="text-[26px] italic font-bold text-[#FF7B25] leading-tight mt-0.5" style={{ fontFamily: "'Playfair Display', serif" }}>
              You Lose Muscle
            </div>
          </div>
          <div className="h-2" />
        </div>
      );
    }

    return (
      <div
        className="relative w-full aspect-video overflow-hidden p-5 flex flex-col justify-between"
        style={{ backgroundColor: bg, color: ink }}
      >
        <svg viewBox="0 0 400 225" className="absolute inset-0 w-full h-full pointer-events-none opacity-55">
          <path d="M-10 180 C 80 40, 180 210, 415 35" fill="none" stroke="#FF7B25" strokeWidth="2.4" />
          <path d="M35 -10 C 120 140, 280 50, 370 230" fill="none" stroke="#FF7B25" strokeWidth="1.6" strokeOpacity="0.65" />
        </svg>
        <div className="relative w-full border-b pt-1" style={{ borderColor: borderCol }} />
        <div className="relative flex-1 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[11px] italic text-[#FF7B25] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
            Wait First...
          </span>
          <div className="text-[18px] font-extrabold leading-tight" style={{ fontFamily: "Poppins, sans-serif" }}>
            You Will Lose
          </div>
          <div className="text-[25px] font-extrabold text-[#FF7B25] leading-none mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
            Muscle
          </div>
        </div>
        <div className="h-2" />
      </div>
    );
  }

  if (lineId === 4) {
    const isDarkInset = opt === "C";
    return (
      <div className="relative w-full aspect-video overflow-hidden bg-[#F6F4EB] text-[#155E47] p-5 flex flex-col justify-between">
        <div className="w-full border-b pt-1 border-[#155E47]/15" />
        {opt === "B" ? (
          <div className="grid grid-cols-12 items-center gap-3 flex-1 px-2">
            <div className="col-span-6">
              <div className="text-[11px] italic text-[#FF7B25]" style={{ fontFamily: "'Playfair Display', serif" }}>
                How GLP-1s Work
              </div>
              <div className="text-[16px] font-extrabold leading-tight mt-1" style={{ fontFamily: "Poppins, sans-serif" }}>
                Like A Cast On A Broken Bone
              </div>
            </div>
            <div className="col-span-6 bg-white rounded-xl p-3 shadow-sm border border-[#155E47]/10 flex items-center justify-center">
              <svg viewBox="0 0 120 70" className="w-28 h-16">
                <path d="M18 35 L52 35 M68 35 L102 35" stroke="#155E47" strokeWidth="10" strokeLinecap="round" />
                <path d="M56 26 L64 44" stroke="#FF7B25" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div
              className={`rounded-2xl px-8 py-4 flex flex-col items-center ${
                isDarkInset ? "bg-[#0D3B2C] text-[#FAF8F2]" : ""
              }`}
            >
              <svg viewBox="0 0 180 75" className="w-40 h-16">
                <path
                  d="M28 42 L80 42 M98 42 L152 42"
                  stroke={isDarkInset ? "#FAF8F2" : "#155E47"}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <circle cx="24" cy="36" r="7" fill={isDarkInset ? "#FAF8F2" : "#155E47"} />
                <circle cx="24" cy="48" r="7" fill={isDarkInset ? "#FAF8F2" : "#155E47"} />
                <circle cx="156" cy="36" r="7" fill={isDarkInset ? "#FAF8F2" : "#155E47"} />
                <circle cx="156" cy="48" r="7" fill={isDarkInset ? "#FAF8F2" : "#155E47"} />
                <path d="M84 26 L94 56" stroke="#FF7B25" strokeWidth="3.5" strokeLinecap="round" />
                {opt === "A" && (
                  <path d="M126 14 Q 108 10, 96 25" fill="none" stroke="#FF7B25" strokeWidth="2.2" strokeLinecap="round" />
                )}
              </svg>
              <div className="text-[12px] italic text-[#FF7B25] mt-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                {opt === "D" ? "Supports Healing Underneath" : "Broken Bone"}
              </div>
              <div className="text-[15px] font-extrabold mt-0.5" style={{ fontFamily: "Poppins, sans-serif" }}>
                GLP-1 Is Like A Cast
              </div>
            </div>
          </div>
        )}
        <div className="h-2" />
      </div>
    );
  }

  // Line 5: Elemental Automation (3 Rounded Rectangular Step Cards)
  const isDarkCards = opt === "C";
  return (
    <div className="relative w-full aspect-video overflow-hidden bg-[#F6F4EB] text-[#155E47] p-5 flex flex-col justify-between">
      <div className="w-full border-b pt-1 border-[#155E47]/15" />
      <div className="flex-1 flex flex-col justify-center">
        <div className="text-center mb-2.5">
          <span className="text-[11px] italic text-[#FF7B25]" style={{ fontFamily: "'Playfair Display', serif" }}>
            What The Hospital Does
          </span>
          <div className="text-[15px] font-extrabold" style={{ fontFamily: "Poppins, sans-serif" }}>
            Holding The Bone Still
          </div>
        </div>
        <div className={opt === "D" ? "grid grid-cols-1 gap-1.5 max-w-[230px] mx-auto w-full" : "grid grid-cols-3 gap-2.5 px-2"}>
          {[
            { num: "01", title: "Surgery" },
            { num: "02", title: "Metal Pins" },
            { num: "03", title: "POP / Cast" },
          ].map((c) => (
            <div
              key={c.num}
              className={`rounded-xl border-2 px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-sm ${
                isDarkCards
                  ? "bg-[#0D3B2C] border-[#FF7B25] text-[#FAF8F2]"
                  : "bg-white border-[#155E47] text-[#155E47]"
              }`}
            >
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FF7B25] text-white mb-1">
                {c.num}
              </span>
              <span className="text-[12px] font-bold" style={{ fontFamily: "Poppins, sans-serif" }}>
                {c.title}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="h-2" />
    </div>
  );
}

export default function IntroDesignSheetPage() {
  const [selections, setSelections] = useState<Record<number, OptionKey>>({
    1: "A",
    2: "A",
    4: "A",
    5: "A",
  });
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [saveStatus, setSaveStatus] = useState("Ready");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.selections) setSelections(parsed.selections);
        if (parsed.notes) setNotes(parsed.notes);
      }
    } catch {}
  }, []);

  const persist = (nextSel: Record<number, OptionKey>, nextNotes: Record<number, string>) => {
    const payload = { selections: nextSel, notes: nextNotes };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
    setSaveStatus("Saving...");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch("/api/design-sheet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        setSaveStatus(data.diskSaved ? `Saved ${data.savedAt}` : `Saved in browser`);
      } catch {
        setSaveStatus("Saved in browser");
      }
    }, 250);
  };

  const pickOption = (lineId: number, opt: OptionKey) => {
    const next = { ...selections, [lineId]: opt };
    setSelections(next);
    persist(next, notes);
  };

  const updateNote = (lineId: number, val: string) => {
    const next = { ...notes, [lineId]: val };
    setNotes(next);
    persist(selections, next);
  };

  const copySummary = async () => {
    const lines = INTRO_BEATS.map(
      (b) =>
        `Line #${b.lineId} (${b.timeRange} · ${b.beatLabel}): Option ${selections[b.lineId] || "A"}${
          notes[b.lineId] ? ` — Note: ${notes[b.lineId]}` : ""
        }`
    );
    await navigator.clipboard.writeText(
      `Intro Design Sheet Approvals — Dr Kaka GLP-1 Deep Dive (Part 2)\n` + lines.join("\n")
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F0F3F7] pb-20">
      <div className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#090A0C]/95 backdrop-blur-md px-5 py-4">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <Link
                href="/planner"
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.08]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Planner
              </Link>
              <h1 className="text-lg font-bold text-white">
                Stage 4 · Intro-Only 4-Option Design Sheet
              </h1>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#155E47]/35 border border-[#155E47]/60 text-[#6ee7b7]">
                {saveStatus}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Dr. Kaka Brand Palette (#F6F4EB Cream · #155E47 Deep Green · #FF7B25 Orange · #0D3B2C Forest · Title Case Only) matched to your selected Obsidian references.
            </p>
          </div>

          <button
            onClick={copySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#D4FF00] hover:bg-[#bfe600] text-black transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied Approvals" : "Copy Intro Selections"}
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-5 py-6 space-y-8">
        {INTRO_BEATS.map((beat) => (
          <section
            key={beat.lineId}
            className="rounded-2xl border border-white/[0.1] bg-[#11151B] p-5 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#155E47]/40 border border-[#155E47]/70 text-white font-semibold">
                    Line #{beat.lineId}
                  </span>
                  <span className="text-zinc-400">{beat.timeRange}</span>
                  <span className="px-2 py-0.5 rounded bg-[#FF7B25]/15 text-[#FF9D5C]">
                    {beat.beatLabel}
                  </span>
                  <span className="text-zinc-500">{beat.sceneType}</span>
                </div>
                <p className="text-sm text-zinc-100">“{beat.spoken}”</p>
              </div>

              <div className="flex items-center gap-3 shrink-0 rounded-xl bg-[#181C24] border border-white/[0.08] p-2">
                <img
                  src={beat.refImg}
                  alt={beat.refLabel}
                  className="w-28 h-16 object-cover rounded-md border border-white/[0.12]"
                />
                <div className="text-[11px] pr-2">
                  <div className="text-zinc-400 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-[#FF7B25]" /> Your Reference
                  </div>
                  <div className="text-white font-medium mt-0.5">{beat.refLabel}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beat.options.map((opt) => {
                const selected = selections[beat.lineId] === opt.key;
                return (
                  <div
                    key={opt.key}
                    onClick={() => pickOption(beat.lineId, opt.key)}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      selected
                        ? "border-[#D4FF00] bg-[#161E19] shadow-[0_0_0_1px_rgba(212,255,0,0.3)]"
                        : "border-white/[0.09] bg-[#151921] hover:border-white/[0.25]"
                    }`}
                  >
                    <div className="rounded-lg overflow-hidden border border-white/[0.08] mb-3">
                      <RenderCardPreview lineId={beat.lineId} opt={opt.key} />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            selected ? "bg-[#D4FF00] text-black" : "bg-white/[0.08] text-white"
                          }`}
                        >
                          Option {opt.key}
                        </span>
                        <span className="text-xs font-semibold text-white">{opt.title}</span>
                      </div>
                      {opt.recommended && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FF7B25]/20 text-[#FF9D5C] border border-[#FF7B25]/40">
                          <Sparkles className="w-2.5 h-2.5" />
                          RECOMMENDED
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">{opt.rationale}</p>
                  </div>
                );
              })}
            </div>

            <div className="pt-1">
              <input
                type="text"
                value={notes[beat.lineId] || ""}
                onChange={(e) => updateNote(beat.lineId, e.target.value)}
                placeholder={`Optional tweak notes for Line #${beat.lineId} (e.g., "Use Option A curves with dark forest bg")...`}
                className="w-full rounded-lg bg-[#0D1014] border border-white/[0.08] px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-[#D4FF00]/50"
              />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
