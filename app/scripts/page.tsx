"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, FileText } from "lucide-react";

type ScriptStatus = "draft" | "approved" | "filmed";

interface ScriptItem {
  id: string;
  title: string;
  client: string;
  format: "9:16 Vertical" | "16:9 Landscape";
  status: ScriptStatus;
  hook: string;
  body: string;
}

const STORAGE_KEY = "motion_studio_scripts_v1";

const DEFAULT_SCRIPTS: ScriptItem[] = [
  {
    id: "scr_1",
    title: "What To Do While On GLP-1s (IMG_0370)",
    client: "Dr Kaka",
    format: "9:16 Vertical",
    status: "filmed",
    hook: "GLP-1 is like a cast on a broken bone — it gives your body the space to heal.",
    body: "1. Quieting the food noise (food agency)\n2. Protecting muscle with protein\n3. Resistance training at home (chair sit-to-stand, bag of rice)",
  },
  {
    id: "scr_2",
    title: "OpenAI Downsizes $20B Round",
    client: "Growithkeda",
    format: "9:16 Vertical",
    status: "approved",
    hook: "OpenAI just quietly cut its own compute spend target in half.",
    body: "Break down capital discipline, infrastructure shift, and what it signals for AI startups.",
  },
];

export default function ScriptsPage() {
  const [scripts, setScripts] = useState<ScriptItem[]>(DEFAULT_SCRIPTS);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_SCRIPTS[0].id);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setScripts(parsed);
          setSelectedId(parsed[0].id);
        }
      }
    } catch {}
  }, []);

  const persist = (next: ScriptItem[]) => {
    setScripts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const selected = scripts.find((s) => s.id === selectedId) || scripts[0];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: ScriptItem = {
      id: `scr_${Date.now()}`,
      title: newTitle.trim(),
      client: "Dr Kaka",
      format: "9:16 Vertical",
      status: "draft",
      hook: "",
      body: "",
    };
    const next = [item, ...scripts];
    persist(next);
    setSelectedId(item.id);
    setNewTitle("");
  };

  const updateSelected = (patch: Partial<ScriptItem>) => {
    if (!selected) return;
    persist(scripts.map((s) => (s.id === selected.id ? { ...s, ...patch } : s)));
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Scripts</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Hooks, talking points, and voiceover drafts before filming or rendering
          </p>
        </div>

        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New script title..."
            className="bg-[#111318] text-zinc-200 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none w-56"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] disabled:opacity-40 text-black font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 bg-[#0F1115] border border-white/[0.07] rounded-2xl divide-y divide-white/[0.06] overflow-hidden">
          {scripts.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={`w-full text-left p-4 transition-colors ${
                s.id === selected?.id ? "bg-white/[0.06]" : "hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                <span>{s.client}</span>
                <span className="capitalize text-zinc-300">{s.status}</span>
              </div>
              <p className="text-xs font-semibold text-white line-clamp-1">{s.title}</p>
            </button>
          ))}
        </div>

        {/* Right Editor */}
        {selected && (
          <div className="lg:col-span-8 bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
              <input
                type="text"
                value={selected.title}
                onChange={(e) => updateSelected({ title: e.target.value })}
                className="bg-transparent text-base font-bold text-white focus:outline-none flex-1 min-w-[200px]"
              />

              <div className="flex items-center gap-2">
                <select
                  value={selected.client}
                  onChange={(e) => updateSelected({ client: e.target.value })}
                  aria-label="Script client"
                  className="bg-[#14171E] text-zinc-300 text-xs rounded-lg px-2.5 py-1.5 border border-white/[0.06]"
                >
                  <option value="Dr Kaka" className="bg-[#111318]">Dr Kaka</option>
                  <option value="Growithkeda" className="bg-[#111318]">Growithkeda</option>
                  <option value="BUYSELL" className="bg-[#111318]">BUYSELL</option>
                  <option value="Personal" className="bg-[#111318]">Personal</option>
                </select>

                <select
                  value={selected.status}
                  onChange={(e) => updateSelected({ status: e.target.value as ScriptStatus })}
                  aria-label="Script status"
                  className="bg-[#14171E] text-zinc-300 text-xs rounded-lg px-2.5 py-1.5 border border-white/[0.06]"
                >
                  <option value="draft" className="bg-[#111318]">Draft</option>
                  <option value="approved" className="bg-[#111318]">Approved</option>
                  <option value="filmed" className="bg-[#111318]">Filmed</option>
                </select>

                {scripts.length > 1 && (
                  <button
                    onClick={() => {
                      const next = scripts.filter((s) => s.id !== selected.id);
                      persist(next);
                      setSelectedId(next[0].id);
                    }}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
                    title="Delete script"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 block mb-1.5">
                Opening Hook
              </label>
              <input
                type="text"
                value={selected.hook}
                onChange={(e) => updateSelected({ hook: e.target.value })}
                placeholder="Write the opening 3-second hook..."
                className="w-full bg-[#14171E] text-zinc-100 placeholder-zinc-600 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 block mb-1.5">
                Script / Talking Points
              </label>
              <textarea
                value={selected.body}
                onChange={(e) => updateSelected({ body: e.target.value })}
                placeholder="Write the full script or bullet beats..."
                rows={10}
                className="w-full bg-[#14171E] text-zinc-200 placeholder-zinc-600 text-xs rounded-xl p-3.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
