"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import {
  DEFAULT_MOODBOARDS,
  MoodboardItem,
  loadMoodboards,
  saveMoodboards,
} from "@/lib/moodboards";
import { Plus, Trash2, Upload, Palette, ArrowUpRight, Layers } from "lucide-react";

export default function MoodboardsPage() {
  const router = useRouter();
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
    setItems(loadMoodboards());
  }, []);

  const persist = (next: MoodboardItem[]) => {
    setItems(next);
    saveMoodboards(next);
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

  const handleCreateBlankCanvas = () => {
    const id = `mb_${Date.now()}`;
    const newBoard: MoodboardItem = {
      id,
      title: "Untitled Moodboard",
      client: clientFilter !== "all" ? clientFilter : "General",
      imageUrl: "",
      colors: ["#F6F4EB", "#155E47", "#FF7B25"],
      tags: ["Canvas"],
      notes: "",
      createdAt: new Date().toISOString().slice(0, 10),
      elements: [],
    };
    persist([newBoard, ...items]);
    router.push(`/moodboards/${id}`);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = `mb_${Date.now()}`;
    const img = imageUrl.trim();
    const newItem: MoodboardItem = {
      id,
      title: title.trim(),
      client: client.trim() || "General",
      imageUrl: img,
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
      elements: [
        ...(img
          ? [
              {
                id: `el_${Date.now()}_img`,
                type: "image" as const,
                x: 60,
                y: 60,
                width: 300,
                content: img,
                label: "Cover Reference",
              },
            ]
          : []),
        ...(notes.trim()
          ? [
              {
                id: `el_${Date.now()}_txt`,
                type: "text" as const,
                x: img ? 400 : 60,
                y: 60,
                width: 300,
                content: notes.trim(),
                label: "Art Direction",
              },
            ]
          : []),
      ],
    };
    persist([newItem, ...items]);
    setTitle("");
    setImageUrl("");
    setNotes("");
    setShowForm(false);
    router.push(`/moodboards/${id}`);
  };

  const clients = Array.from(
    new Set([
      "Dr Kaka",
      "Growithkeda",
      "BUYSELL",
      "Personal",
      ...INITIAL_PROJECTS.map((p) => p.client),
    ])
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
            Visual references, brand palettes, and open canvases — click any board to paste &amp; arrange
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            aria-label="Filter moodboards by client"
            className="bg-[#111318] text-zinc-300 text-xs rounded-xl px-3 py-2 border border-white/[0.06] focus:outline-none"
          >
            <option value="all" className="bg-[#111318]">
              All Clients
            </option>
            {clients.map((c) => (
              <option key={c} value={c} className="bg-[#111318]">
                {c}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111318] hover:bg-[#1A1D24] text-zinc-200 font-medium text-xs border border-white/[0.08] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Brand Board</span>
          </button>

          <button
            onClick={handleCreateBlankCanvas}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs transition-colors"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Blank Canvas</span>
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
              placeholder="Board title (e.g. Ali Abdaal Kinetic Hook)..."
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
              <label
                className="p-2.5 rounded-xl bg-[#14171E] border border-white/[0.06] text-zinc-300 hover:text-white cursor-pointer"
                title="Upload image"
              >
                <Upload className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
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
              Create &amp; Open Canvas
            </button>
          </div>
        </form>
      )}

      {/* Moodboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const previewImage =
            item.imageUrl ||
            item.elements?.find((el) => el.type === "image")?.content ||
            "";
          const elementCount = item.elements?.length || 0;

          return (
            <Link
              key={item.id}
              href={`/moodboards/${item.id}`}
              className="group bg-[#0F1115] border border-white/[0.07] hover:border-white/20 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors"
            >
              <div className="relative h-44 bg-[#14171E] border-b border-white/[0.06] overflow-hidden flex items-center justify-center">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-zinc-600">
                    <Palette className="w-7 h-7" />
                    <span className="text-[11px]">Blank Canvas</span>
                  </div>
                )}
                <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-black/75 text-zinc-100 border border-white/10">
                  {item.client}
                </span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    persist(items.filter((i) => i.id !== item.id));
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 text-zinc-400 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove moodboard"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white group-hover:text-[#D4FF00] transition-colors">
                      {item.title}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-[#D4FF00] shrink-0 transition-colors" />
                  </div>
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
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-zinc-500">
                      {elementCount} {elementCount === 1 ? "item" : "items"}
                    </span>
                    {item.tags.slice(0, 1).map((tag) => (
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
            </Link>
          );
        })}
      </div>
    </main>
  );
}
