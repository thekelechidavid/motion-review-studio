"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Palette, CheckCircle2, Clock } from "lucide-react";

type DesignStatus = "concept" | "in_design" | "review" | "approved";

interface DesignAsset {
  id: string;
  title: string;
  client: string;
  format: string;
  status: DesignStatus;
  notes: string;
}

const STORAGE_KEY = "motion_studio_designs_v1";

const DEFAULT_DESIGNS: DesignAsset[] = [
  {
    id: "des_1",
    title: "Growithkeda — AI Workflow Carousel (Dark)",
    client: "Growithkeda",
    format: "4:5 Carousel",
    status: "review",
    notes: "Electric Lime & Obsidian palette with folded origami mark.",
  },
  {
    id: "des_2",
    title: "Dr Kaka — GLP-1 YouTube Thumbnail",
    client: "Dr Kaka",
    format: "16:9 Thumbnail",
    status: "in_design",
    notes: "Warm Clinic Cream framing with high-contrast Title Case hook.",
  },
];

const STATUS_BADGES: Record<DesignStatus, { label: string; cls: string }> = {
  concept: { label: "Concept", cls: "text-zinc-300 bg-zinc-800 border-white/10" },
  in_design: { label: "In Design", cls: "text-amber-300 bg-amber-500/15 border-amber-500/30" },
  review: { label: "In Review", cls: "text-sky-300 bg-sky-500/15 border-sky-500/30" },
  approved: { label: "Approved", cls: "text-emerald-300 bg-emerald-500/15 border-emerald-500/30" },
};

export default function GraphicDesignPage() {
  const [designs, setDesigns] = useState<DesignAsset[]>(DEFAULT_DESIGNS);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("Growithkeda");
  const [format, setFormat] = useState("4:5 Carousel");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setDesigns(JSON.parse(saved));
    } catch {}
  }, []);

  const persist = (next: DesignAsset[]) => {
    setDesigns(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    persist([
      {
        id: `des_${Date.now()}`,
        title: title.trim(),
        client,
        format,
        status: "concept",
        notes: "",
      },
      ...designs,
    ]);
    setTitle("");
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Graphic Design</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Thumbnails, social carousels, flyers, and brand assets
          </p>
        </div>
      </div>

      {/* Quick Add */}
      <form
        onSubmit={handleAdd}
        className="p-3 rounded-2xl bg-[#0F1115] border border-white/[0.07] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New design deliverable (e.g. 'Dr Kaka Episode 4 Thumbnail')..."
          className="flex-1 bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
        />
        <select
          value={client}
          onChange={(e) => setClient(e.target.value)}
          aria-label="Design client"
          className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06] focus:outline-none"
        >
          <option value="Growithkeda" className="bg-[#111318]">Growithkeda</option>
          <option value="Dr Kaka" className="bg-[#111318]">Dr Kaka</option>
          <option value="BUYSELL" className="bg-[#111318]">BUYSELL</option>
          <option value="Personal" className="bg-[#111318]">Personal</option>
        </select>
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value)}
          aria-label="Design format"
          className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06] focus:outline-none"
        >
          <option value="4:5 Carousel" className="bg-[#111318]">4:5 Carousel</option>
          <option value="16:9 Thumbnail" className="bg-[#111318]">16:9 Thumbnail</option>
          <option value="Flyer / Quote" className="bg-[#111318]">Flyer / Quote</option>
          <option value="Brand Kit" className="bg-[#111318]">Brand Kit</option>
        </select>
        <button
          type="submit"
          disabled={!title.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] disabled:opacity-40 text-black font-bold text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </form>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {designs.map((d) => {
          const badge = STATUS_BADGES[d.status];
          return (
            <div
              key={d.id}
              className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/[0.06] text-zinc-300">
                    {d.client}
                  </span>
                  <select
                    value={d.status}
                    onChange={(e) =>
                      persist(
                        designs.map((item) =>
                          item.id === d.id ? { ...item, status: e.target.value as DesignStatus } : item
                        )
                      )
                    }
                    aria-label={`Status for ${d.title}`}
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border focus:outline-none cursor-pointer ${badge.cls}`}
                  >
                    <option value="concept" className="bg-[#111318] text-zinc-200">Concept</option>
                    <option value="in_design" className="bg-[#111318] text-zinc-200">In Design</option>
                    <option value="review" className="bg-[#111318] text-zinc-200">In Review</option>
                    <option value="approved" className="bg-[#111318] text-zinc-200">Approved</option>
                  </select>
                </div>

                <h3 className="text-sm font-bold text-white">{d.title}</h3>
                {d.notes && <p className="text-xs text-zinc-400 mt-1.5">{d.notes}</p>}
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  {d.format}
                </span>
                <button
                  onClick={() => persist(designs.filter((item) => item.id !== d.id))}
                  className="text-zinc-600 hover:text-rose-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
