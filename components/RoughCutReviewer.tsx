"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Scissors,
  CheckCircle2,
  Sparkles,
  Copy,
  Check,
  Layers,
  MessageSquare,
  Download,
} from "lucide-react";
import VoiceRecorder from "./VoiceRecorder";

export interface CutItem {
  id: string;
  type: string;
  start: number;
  end: number;
  duration: number;
  status: "KEEP" | "CUT";
  reason?: string;
  text?: string;
  words_count?: number;
}

export interface EDLData {
  project: string;
  raw_file: string;
  raw_duration_sec: number;
  cut_duration_sec: number;
  time_trimmed_sec: number;
  time_trimmed_percent: string;
  kept_segments_count: number;
  cuts_count: number;
  kept_timeline: CutItem[];
  edl: CutItem[];
}

interface Directive {
  id: string;
  segmentId: string;
  timecode: string;
  tag: string;
  notes: string;
  voiceTranscript?: string;
  createdAt: string;
}

const CORRECTIVE_TAGS = [
  { id: "cut_too_tight", label: "Cut Too Tight (+150ms)", emoji: "✂️" },
  { id: "restore_breath", label: "Restore Breath", emoji: "💨" },
  { id: "wrong_take", label: "Wrong Take", emoji: "🗣️" },
  { id: "missed_filler", label: "Missed Filler", emoji: "🗑️" },
  { id: "audio_pop", label: "Audio Pop", emoji: "🎚️" },
  { id: "pacing_slow", label: "Tighten Gap", emoji: "⚡" },
];

export default function RoughCutReviewer() {
  const [edlData, setEdlData] = useState<EDLData | null>(null);
  const [viewMode, setViewMode] = useState<"side_by_side" | "rough_cut" | "raw">("side_by_side");
  const [inspectorTab, setInspectorTab] = useState<"timeline" | "directives">("timeline");
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [selectedSegment, setSelectedSegment] = useState<CutItem | null>(null);
  const [filterMode, setFilterMode] = useState<"all" | "kept" | "cuts">("all");

  // Players
  const rawVideoRef = useRef<HTMLVideoElement | null>(null);
  const cutVideoRef = useRef<HTMLVideoElement | null>(null);
  const [rawCurrentTime, setRawCurrentTime] = useState<number>(0);
  const [cutCurrentTime, setCutCurrentTime] = useState<number>(0);

  // Directives state
  const [selectedTag, setSelectedTag] = useState<string>("cut_too_tight");
  const [textNotes, setTextNotes] = useState<string>("");
  const [voiceNote, setVoiceNote] = useState<string>("");
  const [directives, setDirectives] = useState<Directive[]>([]);
  const [copiedSync, setCopiedSync] = useState<boolean>(false);

  useEffect(() => {
    fetch("/videos/cut-lab/edl.json")
      .then((res) => res.json())
      .then((data: EDLData) => {
        setEdlData(data);
        if (data.kept_timeline && data.kept_timeline.length > 0) {
          setSelectedSegment(data.kept_timeline[0]);
        }
      })
      .catch((err) => {
        console.error("Failed to load EDL data:", err);
      });
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}.${ms
      .toString()
      .padStart(2, "0")}`;
  };

  const handleSeekRaw = (time: number) => {
    if (rawVideoRef.current) {
      rawVideoRef.current.currentTime = time;
      rawVideoRef.current.play();
    }
  };

  const handleAddDirective = () => {
    if (!selectedSegment) return;
    const tagObj = CORRECTIVE_TAGS.find((t) => t.id === selectedTag);
    const newDirective: Directive = {
      id: `dir_${Date.now()}`,
      segmentId: selectedSegment.id,
      timecode: `${formatTime(selectedSegment.start)} - ${formatTime(selectedSegment.end)}`,
      tag: tagObj ? `${tagObj.emoji} ${tagObj.label}` : selectedTag,
      notes: textNotes.trim(),
      voiceTranscript: voiceNote.trim(),
      createdAt: new Date().toLocaleTimeString(),
    };
    setDirectives((prev) => [newDirective, ...prev]);
    setTextNotes("");
    setVoiceNote("");
  };

  const compileSyncMarkdown = () => {
    if (!edlData) return "";
    let md = `# 🎬 ROUGH CUT REVISION DIRECTIVE MATRIX\n`;
    md += `**Project:** ${edlData.project}\n`;
    md += `**Source:** ${edlData.raw_file}\n`;
    md += `**Raw Duration:** ${formatTime(edlData.raw_duration_sec)} | **Cut Duration:** ${formatTime(
      edlData.cut_duration_sec
    )} (-${edlData.time_trimmed_percent})\n\n`;
    md += `## Corrective Directives (${directives.length})\n\n`;
    md += `| Timecode | Segment | Issue / Tag | Directive Notes | Spoken Voice Note |\n`;
    md += `| :--- | :--- | :--- | :--- | :--- |\n`;
    directives.forEach((d) => {
      md += `| \`${d.timecode}\` | **${d.segmentId}** | ${d.tag} | ${d.notes || "None"} | ${
        d.voiceTranscript ? `"${d.voiceTranscript}"` : "None"
      } |\n`;
    });
    md += `\n\n> **Instruction for Antigravity:** Re-open \`edl.json\` in \`video_cut_lab\`, update the timestamps / padding buffers as instructed above, and re-render \`IMG_0370_rough_cut.mp4\`.\n`;
    return md;
  };

  const handleCopySync = () => {
    const text = compileSyncMarkdown();
    navigator.clipboard.writeText(text);
    setCopiedSync(true);
    setTimeout(() => setCopiedSync(false), 2500);
  };

  if (!edlData) {
    return (
      <div className="p-16 text-center text-zinc-400">
        <Sparkles className="w-6 h-6 mx-auto mb-2 text-[#D4FF00] animate-spin" />
        <p className="text-xs">Loading timeline...</p>
      </div>
    );
  }

  const displayedSegments = edlData.edl.filter((item) => {
    if (filterMode === "kept") return item.status === "KEEP";
    if (filterMode === "cuts") return item.status === "CUT";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-5">
      {/* Compact Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-400 mb-1">
            <span className="font-semibold text-emerald-400">Dr Kaka</span>
            <span>•</span>
            <span>IMG_0370.MOV</span>
            <span>•</span>
            <span>9:16 Vertical</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Scissors className="w-5 h-5 text-[#D4FF00]" />
            <span>Cutting Room</span>
          </h1>
        </div>

        {/* Single-line Metrics & Sync Action */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#111318] border border-white/[0.06] text-xs text-zinc-300">
            <span>
              Raw <strong className="text-white font-mono">{formatTime(edlData.raw_duration_sec)}</strong>
            </span>
            <span className="text-zinc-600">→</span>
            <span>
              Cut <strong className="text-[#D4FF00] font-mono">{formatTime(edlData.cut_duration_sec)}</strong>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-amber-400 font-semibold">-{edlData.time_trimmed_percent}</span>
          </div>

          {directives.length > 0 && (
            <button
              onClick={handleCopySync}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs transition-colors"
            >
              {copiedSync ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSync ? "Copied!" : `Sync Revisions (${directives.length})`}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Video Viewports (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          {/* Viewport Mode Bar */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/[0.06]">
              {[
                { id: "side_by_side", label: "Side-by-Side" },
                { id: "rough_cut", label: "Rough Cut" },
                { id: "raw", label: "Raw Footage" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setViewMode(tab.id as typeof viewMode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    viewMode === tab.id
                      ? "bg-white/[0.1] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCaptions(!showCaptions)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                  showCaptions
                    ? "bg-[#155E47]/30 text-emerald-300 border-[#155E47]/50"
                    : "bg-[#111318] text-zinc-400 border-white/[0.06] hover:text-zinc-200"
                }`}
              >
                {showCaptions ? "Captions ON" : "Captions OFF"}
              </button>
              <a
                href="/videos/cut-lab/captions.srt"
                download="Dr_Kaka_GLP1_Captions.srt"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#111318] border border-white/[0.06] text-zinc-300 hover:text-white transition-colors"
              >
                <Download className="w-3 h-3" />
                <span>SRT</span>
              </a>
            </div>
          </div>

          {/* Players Grid */}
          <div className={`grid gap-4 ${viewMode === "side_by_side" ? "grid-cols-2" : "grid-cols-1"}`}>
            {(viewMode === "side_by_side" || viewMode === "raw") && (
              <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl overflow-hidden flex flex-col">
                <div className="px-3.5 py-2 border-b border-white/[0.06] flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Raw
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {formatTime(rawCurrentTime)} / {formatTime(edlData.raw_duration_sec)}
                  </span>
                </div>
                <div className="relative aspect-[9/16] bg-black flex items-center justify-center overflow-hidden">
                  <video
                    ref={rawVideoRef}
                    src="/videos/cut-lab/raw_preview.mp4"
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                    onTimeUpdate={(e) => setRawCurrentTime(e.currentTarget.currentTime)}
                  />
                </div>
              </div>
            )}

            {(viewMode === "side_by_side" || viewMode === "rough_cut") && (
              <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl overflow-hidden flex flex-col">
                <div className="px-3.5 py-2 border-b border-white/[0.06] flex items-center justify-between text-xs">
                  <span className="font-medium text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Rough Cut
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {formatTime(cutCurrentTime)} / {formatTime(edlData.cut_duration_sec)}
                  </span>
                </div>
                <div className="relative aspect-[9/16] bg-black flex items-center justify-center overflow-hidden">
                  <video
                    key={showCaptions ? "captioned" : "clean"}
                    ref={cutVideoRef}
                    src={showCaptions ? "/videos/cut-lab/cut_captioned.mp4" : "/videos/cut-lab/cut_preview.mp4"}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                    onTimeUpdate={(e) => setCutCurrentTime(e.currentTarget.currentTime)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Clean 2-Tab Inspector (5 Cols) */}
        <div className="lg:col-span-5 bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 space-y-4">
          {/* Inspector Tabs */}
          <div className="flex items-center justify-between border-b border-white/[0.06]">
            <div className="flex items-center gap-5 text-xs">
              <button
                onClick={() => setInspectorTab("timeline")}
                className={`pb-2.5 font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                  inspectorTab === "timeline"
                    ? "border-[#D4FF00] text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Timeline ({displayedSegments.length})</span>
              </button>

              <button
                onClick={() => setInspectorTab("directives")}
                className={`pb-2.5 font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                  inspectorTab === "directives"
                    ? "border-[#D4FF00] text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Directives</span>
                {directives.length > 0 && (
                  <span className="px-1.5 rounded-full bg-[#D4FF00] text-[10px] font-bold text-black">
                    {directives.length}
                  </span>
                )}
              </button>
            </div>

            {selectedSegment && (
              <span className="text-[11px] font-mono text-zinc-500 pb-2">
                {formatTime(selectedSegment.start)}
              </span>
            )}
          </div>

          {inspectorTab === "timeline" ? (
            <div className="space-y-3">
              {/* Filter Pills */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-[11px]">
                  <button
                    onClick={() => setFilterMode("all")}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      filterMode === "all" ? "bg-white/[0.1] text-white" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilterMode("kept")}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      filterMode === "kept" ? "bg-white/[0.1] text-emerald-400" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Kept ({edlData.kept_segments_count})
                  </button>
                  <button
                    onClick={() => setFilterMode("cuts")}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      filterMode === "cuts" ? "bg-white/[0.1] text-rose-400" : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Cuts ({edlData.cuts_count})
                  </button>
                </div>

                {selectedSegment && (
                  <button
                    onClick={() => setInspectorTab("directives")}
                    className="text-[11px] font-semibold text-[#D4FF00] hover:underline"
                  >
                    + Add Note
                  </button>
                )}
              </div>

              {/* Scrollable Segment List */}
              <div className="max-h-[540px] overflow-y-auto space-y-1.5 pr-1">
                {displayedSegments.map((item) => {
                  const isSelected = selectedSegment?.id === item.id;
                  const isKeep = item.status === "KEEP";

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedSegment(item);
                        handleSeekRaw(item.start);
                      }}
                      className={`p-2.5 rounded-xl cursor-pointer transition-colors border ${
                        isSelected
                          ? "bg-[#14171E] border-[#D4FF00]/50"
                          : "bg-transparent border-transparent hover:bg-white/[0.03]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-mono text-zinc-400 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${isKeep ? "bg-emerald-400" : "bg-rose-400"}`} />
                          {formatTime(item.start)} – {formatTime(item.end)}
                        </span>
                        <span className={`text-[10px] font-medium ${isKeep ? "text-emerald-400" : "text-rose-400"}`}>
                          {isKeep ? "Kept" : item.type.replace("CUT_", "")}
                        </span>
                      </div>
                      <p className={`text-xs leading-relaxed ${isKeep ? "text-zinc-200" : "text-zinc-500 line-through"}`}>
                        {item.text || item.reason}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Selected Segment Summary */}
              {selectedSegment ? (
                <div className="p-3 rounded-xl bg-[#14171E] border border-white/[0.06] text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{selectedSegment.id}</span>
                    <span className="text-[11px] font-mono text-zinc-400">
                      {formatTime(selectedSegment.start)} – {formatTime(selectedSegment.end)}
                    </span>
                  </div>
                  <p className="text-zinc-400 line-clamp-2 italic">
                    {selectedSegment.text || selectedSegment.reason || "Silence interval"}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Select a segment from the Timeline tab first.</p>
              )}

              {/* Issue Tags */}
              <div>
                <span className="text-[11px] font-semibold text-zinc-400 block mb-1.5">Issue Tag</span>
                <div className="flex flex-wrap gap-1.5">
                  {CORRECTIVE_TAGS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTag(t.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 border transition-colors ${
                        selectedTag === t.id
                          ? "bg-[#D4FF00]/15 text-[#D4FF00] border-[#D4FF00]/40"
                          : "bg-[#14171E] text-zinc-400 border-white/[0.05] hover:text-zinc-200"
                      }`}
                    >
                      <span>{t.emoji}</span>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Recorder */}
              <VoiceRecorder
                onTranscriptReady={(transcript) => {
                  setVoiceNote(transcript);
                  if (!textNotes) setTextNotes(`[Voice Directive]: ${transcript}`);
                }}
              />

              {/* Written Note */}
              <textarea
                value={textNotes}
                onChange={(e) => setTextNotes(e.target.value)}
                placeholder="Add revision note for this cut..."
                rows={3}
                className="w-full bg-[#14171E] border border-white/[0.06] rounded-xl p-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-[#D4FF00]/60 transition-colors resize-none"
              />

              <button
                onClick={handleAddDirective}
                disabled={!selectedSegment}
                className="w-full py-2.5 rounded-xl bg-[#155E47] hover:bg-[#197055] text-white text-xs font-semibold disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Log Directive</span>
              </button>

              {/* Logged Directives List */}
              {directives.length > 0 && (
                <div className="pt-3 border-t border-white/[0.06] space-y-2 max-h-48 overflow-y-auto pr-1">
                  {directives.map((d) => (
                    <div key={d.id} className="p-2.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-[11px] space-y-1">
                      <div className="flex items-center justify-between font-semibold text-zinc-200">
                        <span>{d.tag}</span>
                        <span className="font-mono text-zinc-500">{d.timecode}</span>
                      </div>
                      {d.notes && <p className="text-zinc-400">{d.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
