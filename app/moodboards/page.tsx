"use client";

import React, { useState, useEffect } from "react";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import { Plus, Trash2, Sparkles, Upload, Palette } from "lucide-react";

interface MoodboardItem {
  id: string;
  title: string;
  client: string;
  imageUrl: string;
  colors: string[];
  tags: string[];
  notes: string;
  createdAt: string;
}

const STORAGE_KEY = "motion_studio_moodboards_v1";

const DEFAULT_MOODBOARDS: MoodboardItem[] = [
  {
    id: "mb_drkaka_clinic",
    title: "Dr Kaka — Warm Clinic Editorial",
    client: "Dr Kaka",
    imageUrl: "/out/glp1lifestyle/scene_01.jpg",
    colors: ["#F6F4EB", "#155E47", "#FF7B25", "#FFFFFF"],
    tags: ["Editorial", "Anatomical", "Title Case"],
    notes: "Warm cream canvas, deep forest green headlines, terracotta/orange highlights. Zero UI boxes.",
    createdAt: "2026-12-01",
  },
  {
    id: "mb_growithkeda_obsidian",
    title: "Growithkeda — Obsidian & Electric Lime",
    client: "Growithkeda",
    imageUrl: "/videos/growithkeda/openai-downsizes/scene_01_hook.jpg",
    colors: ["#090A0C", "#1B161A", "#BFD244", "#FFFFFF"],
    tags: ["High Contrast", "Kinetic Type", "Dark Mode"],
    notes: "Dark obsidian surfaces with sharp lime accents and crisp kinetic typography.",
    createdAt: "2026-12-01",
  },
];

export default function MoodboardsPage() {
  const [items, setItems] = useState<MoodboardItem[]>(DEFAULT_MOODBOARDS);
  const [clientFilter, setClientFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  // Form
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("Dr Kaka");
  const [imageUrl, setImageUrl] = useState("");
  const [colorsInput, setColorsInput] = useState("#F6F4EB, #155E47, #FF7B25");
  const [tagsInput, setTagsInput] = useState("Typography, Pacing");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {}
  }, []);

  const persist = (next: MoodboardItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newItem: MoodboardItem = {
      id: `mb_${Date.now()}`,
      title: title.trim(),
      client: client.trim() || "General",
      imageUrl: imageUrl.trim(),
      colors: colorsInput
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
        .slice(0, 5),
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: notes.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist([newItem, ...items]);
    setTitle("");
    setImageUrl("");
    setNotes("");
    setShowForm(false);
  };

  const clients = Array.from(
    new Set(["Dr Kaka", "Growithkeda", "BUYSELL", "Personal", ...INITIAL_PROJECTS.map((p) => p.client)])
  );
  const filtered = items.filter(
    (i) => clientFilter === "all" || i.client.toLowerCase() === clientFilter.toLowerCase()
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Moodboards</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Visual references, color systems, and art direction per client
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            aria-label="Filter moodboards by client"
            className="bg-[#111318] text-zinc-300 text-xs rounded-xl px-3 py-2 border border-white/[0.06] focus:outline-none"
          >
            <option value="all" className="bg-[#111318]">All Clients</option>
            {clients.map((c) => (
              <option key={c} value={c} className="bg-[#111318]">{c}</option>
            ))}
          </select>

          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Reference</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="p-5 rounded-2xl bg-[#0F1115] border border-white/[0.08] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reference title (e.g. Ali Abdaal Kinetic Hook)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
            />
            <input
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Client (e.g. Dr Kaka)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL or upload →"
                className="flex-1 bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:outline-none"
              />
              <label className="p-2.5 rounded-xl bg-[#14171E] border border-white/[0.06] text-zinc-300 hover:text-white cursor-pointer" title="Upload image">
                <Upload className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              value={colorsInput}
              onChange={(e) => setColorsInput(e.target.value)}
              placeholder="Hex colors (#F6F4EB, #155E47)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:outline-none"
            />
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Tags (Pacing, Typography)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:outline-none"
            />
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Art direction notes..."
            rows={2}
            className="w-full bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:outline-none resize-none"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D4FF00] text-black font-bold text-xs"
            >
              Save Reference
            </button>
          </div>
        </form>
      )}

      {/* Moodboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="group bg-[#0F1115] border border-white/[0.07] rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div className="relative h-44 bg-[#14171E] border-b border-white/[0.06] overflow-hidden flex items-center justify-center">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <Palette className="w-8 h-8 text-zinc-600" />
              )}
              <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-black/75 text-zinc-100 border border-white/10">
                {item.client}
              </span>
              <button
                onClick={() => persist(items.filter((i) => i.id !== item.id))}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 text-zinc-400 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove reference"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                {item.notes && (
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {item.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  {item.colors.map((hex, idx) => (
                    <span
                      key={idx}
                      title={hex}
                      className="w-4 h-4 rounded-full border border-white/20"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  {item.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-0.5 rounded bg-white/[0.05] text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
