"use client";

import React, { useEffect, useRef, useState } from "react";
import ThumbnailSyncModal from "./ThumbnailSyncModal";
import {
  Sparkles,
  Upload,
  Mic,
  Square,
  RefreshCw,
  Download,
  Trash2,
  Plus,
  Image as ImageIcon,
  User,
  Palette,
  Type,
  FileText,
  Wand2,
  Check,
  Loader2,
  Layers,
  History,
  X,
  Volume2,
  Search,
  Maximize2,
  Save,
  FolderOpen,
} from "lucide-react";

interface PaletteColor {
  name: string;
  hex: string;
}

interface BrandPreset {
  id: string;
  clientName: string;
  tagline: string;
  primaryFont: string;
  secondaryFont: string;
  typographyRules: string;
  palette: PaletteColor[];
  defaultSkillIds: string[];
  defaultCharacterIds: string[];
}

interface SkillItem {
  id: string;
  name: string;
  kind: "skill" | "rule";
  path: string;
  summary: string;
}

interface CharacterAsset {
  id: string;
  label: string;
  src: string;
}

interface ReferenceAsset {
  id: string;
  name: string;
  src: string;
  note: string;
  creator?: string;
  obsidianPath?: string;
  sourceUrl?: string;
}

interface CatalogRefItem {
  id: string;
  label: string;
  creator: string;
  webUrl: string;
  obsidianPath: string;
  sourceUrl?: string;
}

interface CatalogRefGroup {
  id: string;
  title: string;
  subtitle: string;
  items: CatalogRefItem[];
}

interface SavedConceptBrief {
  id: string;
  sessionTitle: string;
  clientName: string;
  aspectRatio: string;
  prompt: string;
  referenceImages: ReferenceAsset[];
  characterImages: CharacterAsset[];
  updatedAt: string;
}

interface CustomBrandFile {
  id: string;
  name: string;
  content: string;
}

interface UploadedFont {
  id: string;
  name: string;
}

interface ThumbnailVersion {
  id: string;
  version: number;
  mode: "create" | "refine";
  prompt: string;
  aspectRatio: string;
  imageSize: string;
  modelUsed: string;
  imageUrl: string;
  notes?: string;
  parentUrl?: string | null;
  createdAt: string;
}

interface ThumbnailSession {
  id: string;
  title: string;
  clientName: string;
  aspectRatio: string;
  createdAt: string;
  updatedAt: string;
  versions: ThumbnailVersion[];
}

const REFINE_QUICK_CHIPS = [
  "Make subject 20% larger & sharper",
  "Make headline bigger & higher contrast",
  "Brighten subject lighting & skin warmth",
  "Simplify background so text pops more",
  "Swap headline emphasis color to brand accent",
];

const ASPECT_OPTIONS = [
  { id: "16:9", label: "16:9 YouTube", hint: "1280×720" },
  { id: "9:16", label: "9:16 Shorts / Reels", hint: "1080×1920" },
  { id: "4:5", label: "4:5 IG Portrait", hint: "1080×1350" },
  { id: "1:1", label: "1:1 Square", hint: "1080×1080" },
];

const MODEL_OPTIONS = [
  { id: "gemini-nano-banana-3", label: "Nano Banana 3 (Best Quality)" },
  { id: "gemini-nano-banana-2.1", label: "Nano Banana 2.1" },
  { id: "gemini-3-pro-image", label: "Gemini 3 Pro Image" },
  { id: "gemini-3.1-flash-image", label: "Gemini 3.1 Flash Image (Fast)" },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ThumbnailStudio() {
  // Library from API
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [savedCharacters, setSavedCharacters] = useState<CharacterAsset[]>([]);
  const [brandPresets, setBrandPresets] = useState<BrandPreset[]>([]);
  const [sessions, setSessions] = useState<ThumbnailSession[]>([]);
  const [referenceGroups, setReferenceGroups] = useState<CatalogRefGroup[]>([]);
  const [obsidianCanvasPath, setObsidianCanvasPath] = useState<string | null>(null);
  const [savedBriefs, setSavedBriefs] = useState<SavedConceptBrief[]>([]);
  const [loadingLib, setLoadingLib] = useState(true);

  // Composer State
  const [sessionTitle, setSessionTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [refinePrompt, setRefinePrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [imageSize, setImageSize] = useState("2K");
  const [model, setModel] = useState("gemini-nano-banana-3");

  // References & Characters
  const [referenceImages, setReferenceImages] = useState<ReferenceAsset[]>([]);
  const [characterImages, setCharacterImages] = useState<CharacterAsset[]>([]);
  const [showRefModal, setShowRefModal] = useState(false);
  const [activeRefTab, setActiveRefTab] = useState("all");
  const [refSearch, setRefSearch] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [briefSaveStatus, setBriefSaveStatus] = useState<string | null>(null);

  // Client Branding & Skills
  const [selectedPresetId, setSelectedPresetId] = useState("dr-kaka");
  const [clientName, setClientName] = useState("Dr Kaka (@DrKakaMD)");
  const [primaryFont, setPrimaryFont] = useState("Poppins ExtraBold");
  const [secondaryFont, setSecondaryFont] = useState("Playfair Display Italic");
  const [typographyRules, setTypographyRules] = useState("");
  const [palette, setPalette] = useState<PaletteColor[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [skillSearch, setSkillSearch] = useState("");
  const [customBrandFiles, setCustomBrandFiles] = useState<CustomBrandFile[]>([]);
  const [uploadedFonts, setUploadedFonts] = useState<UploadedFont[]>([]);

  // Active Session & Generation State
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAntigravityModalOpen, setIsAntigravityModalOpen] = useState(false);
  const [antigravityMode, setAntigravityMode] = useState<"create" | "refine">("create");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSkillDrawer, setShowSkillDrawer] = useState(false);
  const [apiKeyOverride, setApiKeyOverride] = useState("");

  // Audio Recording State (supports both main prompt & refine prompt)
  const [recordingTarget, setRecordingTarget] = useState<"main" | "refine" | null>(null);
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let localSessions: ThumbnailSession[] = [];
    try {
      const savedKey = localStorage.getItem("thumb_studio_gemini_key");
      if (savedKey) setApiKeyOverride(savedKey);
      const savedSessions = localStorage.getItem("thumb_studio_sessions_v1");
      if (savedSessions) localSessions = JSON.parse(savedSessions);
    } catch {}
    Promise.all([
      fetch("/api/thumbnails/library").then((r) => r.json()),
      fetch("/api/thumbnails/brief").then((r) => r.json()).catch(() => ({ briefs: [] })),
    ])
      .then(([data, briefData]) => {
        setSkills(data.skills || []);
        setSavedCharacters(data.characters || []);
        setBrandPresets(data.brandPresets || []);
        setReferenceGroups(data.referenceGroups || []);
        setObsidianCanvasPath(data.obsidianCanvasPath || null);

        let localBriefs: SavedConceptBrief[] = [];
        try {
          const rawB = localStorage.getItem("thumb_studio_concept_briefs_v1");
          if (rawB) localBriefs = JSON.parse(rawB);
        } catch {}
        const serverBriefs: SavedConceptBrief[] = briefData?.briefs || [];
        const bMap = new Map<string, SavedConceptBrief>();
        for (const b of serverBriefs) bMap.set(b.id, b);
        for (const b of localBriefs) {
          if (!bMap.has(b.id)) bMap.set(b.id, b);
        }
        setSavedBriefs(Array.from(bMap.values()));

        const serverSessions: ThumbnailSession[] = data.sessions || [];
        const mergedMap = new Map<string, ThumbnailSession>();
        for (const s of serverSessions) mergedMap.set(s.id, s);
        for (const s of localSessions) {
          const existing = mergedMap.get(s.id);
          if (!existing || (s.versions?.length || 0) >= (existing.versions?.length || 0)) {
            mergedMap.set(s.id, s);
          }
        }
        const mergedSessions = Array.from(mergedMap.values()).sort((a, b) =>
          (b.updatedAt || "").localeCompare(a.updatedAt || "")
        );
        setSessions(mergedSessions);

        const kaka = (data.brandPresets || []).find((b: BrandPreset) => b.id === "dr-kaka");
        if (kaka) {
          applyPreset(kaka, data.characters || []);
        }
        if (mergedSessions.length > 0) {
          const latest = mergedSessions[0];
          setActiveSessionId(latest.id);
          if (latest.versions?.length) {
            setActiveVersionId(latest.versions[latest.versions.length - 1].id);
          }
        }
      })
      .catch((e) => setErrorMsg(String(e)))
      .finally(() => setLoadingLib(false));
  }, []);

  const applyPreset = (preset: BrandPreset, charsPool: CharacterAsset[] = savedCharacters) => {
    setSelectedPresetId(preset.id);
    setClientName(preset.clientName);
    setPrimaryFont(preset.primaryFont);
    setSecondaryFont(preset.secondaryFont);
    setTypographyRules(preset.typographyRules);
    setPalette(preset.palette);
    setSelectedSkillIds(preset.defaultSkillIds || []);
    if (preset.defaultCharacterIds?.length) {
      const matched = charsPool.filter((c) => preset.defaultCharacterIds.includes(c.id));
      if (matched.length) setCharacterImages(matched);
    } else if (preset.id !== "custom") {
      setCharacterImages([]);
    }
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;
  const activeVersion =
    activeSession?.versions?.find((v) => v.id === activeVersionId) ||
    activeSession?.versions?.[activeSession.versions.length - 1] ||
    null;

  const toggleVaultReference = (item: CatalogRefItem) => {
    setReferenceImages((prev) => {
      const exists = prev.some((x) => x.id === item.id || x.src === item.webUrl);
      if (exists) {
        return prev.filter((x) => x.id !== item.id && x.src !== item.webUrl);
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.label,
          src: item.webUrl,
          note: "Layout, framing & visual hook reference",
          creator: item.creator,
          obsidianPath: item.obsidianPath,
          sourceUrl: item.sourceUrl,
        },
      ];
    });
  };

  const totalVaultRefs = referenceGroups.reduce((acc, g) => acc + g.items.length, 0);

  const visibleCatalogItems = (() => {
    const q = refSearch.trim().toLowerCase();
    const pool =
      activeRefTab === "all"
        ? referenceGroups.flatMap((g) => g.items)
        : referenceGroups.find((g) => g.id === activeRefTab)?.items || [];
    if (!q) return pool;
    return pool.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.creator.toLowerCase().includes(q) ||
        it.id.toLowerCase().includes(q)
    );
  })();

  const saveConceptBrief = async () => {
    if (!prompt.trim() && referenceImages.length === 0) {
      setErrorMsg("Add a concept description or pick at least one reference image first.");
      return;
    }
    setErrorMsg(null);
    setBriefSaveStatus("Saving...");
    const skillNames = skills.filter((s) => selectedSkillIds.includes(s.id)).map((s) => s.name);
    let md = `# Thumbnail Concept Plan: ${sessionTitle.trim() || "Untitled"}\n`;
    md += `- Client: ${clientName} | Format: ${aspectRatio}\n\n`;
    md += `## Concept Description\n${prompt.trim() || "(None)"}\n\n`;
    if (referenceImages.length > 0) {
      md += `## Selected Reference Images (${referenceImages.length})\n`;
      referenceImages.forEach((r, idx) => {
        md += `${idx + 1}. **${r.name}** (${r.creator || "Uploaded"}) — Role: ${r.note}`;
        if (r.obsidianPath) md += ` | Obsidian: \`${r.obsidianPath}\``;
        md += `\n`;
      });
      md += `\n`;
    }
    if (characterImages.length > 0) {
      md += `## Subject / Character Frames\n`;
      characterImages.forEach((c) => {
        md += `- ${c.label} (\`${c.src.startsWith("data:") ? "uploaded inline image" : c.src}\`)\n`;
      });
    }

    try {
      const res = await fetch("/api/thumbnails/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionTitle: sessionTitle.trim() || "Dr Kaka Thumbnail Concept",
          clientName,
          aspectRatio,
          prompt,
          referenceImages,
          characterImages,
          brandConfig: { clientName, primaryFont, secondaryFont, typographyRules, palette },
          selectedSkillNames: skillNames,
          markdown: md,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save brief");
      setSavedBriefs(data.briefs || []);
      try {
        localStorage.setItem("thumb_studio_concept_briefs_v1", JSON.stringify(data.briefs || []));
      } catch {}
      setBriefSaveStatus(data.diskSaved ? "Saved to Studio + Obsidian" : "Saved in Browser");
      setTimeout(() => setBriefSaveStatus(null), 3500);
    } catch (e: any) {
      setErrorMsg(e?.message || "Failed to save brief");
      setBriefSaveStatus(null);
    }
  };

  const loadConceptBrief = (b: SavedConceptBrief) => {
    setSessionTitle(b.sessionTitle || "");
    setPrompt(b.prompt || "");
    if (b.aspectRatio) setAspectRatio(b.aspectRatio);
    setReferenceImages(Array.isArray(b.referenceImages) ? b.referenceImages : []);
    if (Array.isArray(b.characterImages) && b.characterImages.length > 0) {
      setCharacterImages(b.characterImages);
    }
  };

  // Reference Images Upload
  const handleReferenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const src = await fileToDataUrl(f);
      setReferenceImages((prev) => [
        ...prev,
        { id: `ref_${Date.now()}_${Math.random()}`, name: f.name, src, note: "Layout & style reference" },
      ]);
    }
    e.target.value = "";
  };

  // Character Images Upload
  const handleCharacterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const src = await fileToDataUrl(f);
      setCharacterImages((prev) => [
        ...prev,
        { id: `char_${Date.now()}_${Math.random()}`, label: f.name.replace(/\.[^.]+$/, ""), src },
      ]);
    }
    e.target.value = "";
  };

  const toggleSavedCharacter = (c: CharacterAsset) => {
    setCharacterImages((prev) =>
      prev.some((x) => x.id === c.id) ? prev.filter((x) => x.id !== c.id) : [...prev, c]
    );
  };

  // Brand Skill / Doc / Font Upload
  const handleBrandFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      if (/\.(ttf|otf|woff2?)$/i.test(f.name)) {
        const cleanName = f.name.replace(/\.[^.]+$/, "");
        setUploadedFonts((prev) => [...prev, { id: `font_${Date.now()}_${Math.random()}`, name: cleanName }]);
        // Register browser preview font if possible
        try {
          const buf = await f.arrayBuffer();
          const ff = new FontFace(cleanName, buf);
          await ff.load();
          document.fonts.add(ff);
        } catch {}
      } else {
        const text = await f.text();
        setCustomBrandFiles((prev) => [
          ...prev,
          { id: `bf_${Date.now()}_${Math.random()}`, name: f.name, content: text.slice(0, 6000) },
        ]);
      }
    }
    e.target.value = "";
  };

  // Voice Prompt Recording -> Gemini Audio Transcription
  const startRecording = async (target: "main" | "refine") => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await transcribeAudioBlob(blob, target);
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecordingTarget(target);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch (err: any) {
      setErrorMsg("Microphone access denied or unavailable. You can also upload an audio file.");
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
    setRecordingTarget(null);
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: "main" | "refine") => {
    const file = e.target.files?.[0];
    if (!file) return;
    await transcribeAudioBlob(file, target);
    e.target.value = "";
  };

  const transcribeAudioBlob = async (blob: Blob, target: "main" | "refine") => {
    setIsTranscribingAudio(true);
    try {
      const fd = new FormData();
      fd.append("audio", blob, "prompt.webm");
      if (apiKeyOverride.trim()) fd.append("apiKey", apiKeyOverride.trim());
      const res = await fetch("/api/thumbnails/transcribe", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed");
      if (data.transcript) {
        if (target === "main") {
          setPrompt((prev) => (prev ? `${prev}\n${data.transcript}` : data.transcript));
        } else {
          setRefinePrompt((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript));
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Audio transcription error");
    } finally {
      setIsTranscribingAudio(false);
    }
  };

  // Generate or Refine Thumbnail
  const runGeneration = async (mode: "create" | "refine") => {
    const activeText = mode === "refine" ? refinePrompt.trim() : prompt.trim();
    if (!activeText) {
      setErrorMsg(mode === "refine" ? "Enter a refinement instruction first." : "Enter or record a thumbnail prompt first.");
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const selectedSkills = skills
        .filter((s) => selectedSkillIds.includes(s.id))
        .map((s) => ({ id: s.id, name: s.name, path: s.path }));

      const res = await fetch("/api/thumbnails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: mode === "refine" && activeSession ? activeSession.id : undefined,
          existingSession: mode === "refine" && activeSession ? activeSession : undefined,
          sessionTitle: sessionTitle.trim() || undefined,
          mode,
          prompt: activeText,
          aspectRatio,
          imageSize,
          model,
          brandConfig: {
            clientName,
            primaryFont,
            secondaryFont,
            typographyRules,
            palette,
          },
          selectedSkills,
          customBrandFiles,
          uploadedFonts,
          referenceImages: referenceImages.map((r) => ({ src: r.src, note: r.note })),
          characterImages: characterImages.map((c) => ({ src: c.src, label: c.label })),
          baseThumbnailUrl: mode === "refine" ? activeVersion?.imageUrl : null,
          apiKey: apiKeyOverride.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");

      const updatedSession: ThumbnailSession = data.session;
      setSessions((prev) => {
        const exists = prev.some((s) => s.id === updatedSession.id);
        const next = !exists
          ? [updatedSession, ...prev]
          : prev.map((s) => (s.id === updatedSession.id ? updatedSession : s));
        try {
          localStorage.setItem("thumb_studio_sessions_v1", JSON.stringify(next.slice(0, 12)));
        } catch {}
        return next;
      });
      setActiveSessionId(updatedSession.id);
      setActiveVersionId(data.version.id);
      if (mode === "refine") setRefinePrompt("");
    } catch (err: any) {
      setErrorMsg(err.message || "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteSession = async (sid: string) => {
    await fetch(`/api/thumbnails/generate?sessionId=${encodeURIComponent(sid)}`, { method: "DELETE" });
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== sid);
      try {
        localStorage.setItem("thumb_studio_sessions_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
    if (activeSessionId === sid) {
      setActiveSessionId(null);
      setActiveVersionId(null);
    }
  };

  const filteredSkills = skills.filter(
    (s) =>
      s.name.toLowerCase().includes(skillSearch.toLowerCase()) ||
      s.summary.toLowerCase().includes(skillSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F0F3F7] p-4 sm:p-6">
      <div className="max-w-[1600px] mx-auto space-y-5">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#D4FF00]/15 text-[#D4FF00] text-[10px] font-bold uppercase tracking-wider border border-[#D4FF00]/30">
                Nano Banana AI Studio
              </span>
              <span className="text-xs text-zinc-500">Multi-Reference · Audio Brief · Brand-Locked Refinement</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mt-1">AI Thumbnail Studio</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setAspectRatio(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  aspectRatio === opt.id
                    ? "bg-[#D4FF00] text-black border-[#D4FF00] font-semibold"
                    : "bg-[#111318] text-zinc-400 border-white/[0.08] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="p-1 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* LEFT: Inputs & Brand Controls (5 cols) */}
          <div className="xl:col-span-5 space-y-4">
            {/* 1. Creative Text or Audio Prompt */}
            <section className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4FF00]" />
                  1. Creative Brief (Text or Audio)
                </h2>
                <div className="flex items-center gap-1.5">
                  {recordingTarget === "main" ? (
                    <button
                      onClick={stopRecording}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500 text-white text-[11px] font-semibold animate-pulse"
                    >
                      <Square className="w-3 h-3" /> Stop ({recordSeconds}s)
                    </button>
                  ) : (
                    <button
                      onClick={() => startRecording("main")}
                      disabled={isTranscribingAudio}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 text-[11px] font-medium border border-white/[0.08]"
                    >
                      <Mic className="w-3 h-3 text-[#D4FF00]" /> Voice Prompt
                    </button>
                  )}
                  <label className="cursor-pointer flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 text-[11px] font-medium border border-white/[0.08]">
                    <Volume2 className="w-3 h-3" /> Audio File
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => handleAudioFileUpload(e, "main")}
                    />
                  </label>
                </div>
              </div>

              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Thumbnail Project Name (e.g. GLP-1 Deep Dive — Who Should Not Take Ozempic)"
                className="w-full px-3 py-2 rounded-xl bg-[#090A0C] border border-white/[0.08] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4FF00]/60"
              />

              <div className="relative">
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the thumbnail concept, text on screen, facial expression, props, and mood... or hit Voice Prompt to speak your brief."
                  className="w-full px-3 py-2.5 rounded-xl bg-[#090A0C] border border-white/[0.08] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4FF00]/60 resize-y"
                />
                {isTranscribingAudio && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#D4FF00]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Transcribing audio brief with Gemini...
                  </div>
                )}
              </div>

              {savedBriefs.length > 0 && (
                <div className="pt-1 border-t border-white/[0.06] space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Saved Thumbnail Concept Plans (1-Click Reload)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {savedBriefs.slice(0, 6).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => loadConceptBrief(b)}
                        className="px-2 py-1 rounded-lg bg-[#090A0C] hover:bg-white/[0.08] border border-white/[0.08] text-[10px] text-zinc-300 flex items-center gap-1.5"
                      >
                        <FolderOpen className="w-3 h-3 text-[#D4FF00]" />
                        <span className="max-w-[160px] truncate">{b.sessionTitle}</span>
                        <span className="text-zinc-500">({b.referenceImages?.length || 0} refs)</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 2. Reference Images (Obsidian Bank + Custom Uploads) */}
            <section className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-[#D4FF00]" />
                  2. Reference Images ({referenceImages.length})
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRefSearch("");
                      setShowRefModal(true);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#155E47]/50 hover:bg-[#155E47]/80 text-xs font-semibold text-white border border-[#155E47]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#D4FF00]" />
                    Obsidian Bank ({totalVaultRefs})
                  </button>
                  <label className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-medium text-white border border-white/[0.1]">
                    <Upload className="w-3.5 h-3.5 text-[#D4FF00]" /> Upload
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleReferenceUpload} />
                  </label>
                </div>
              </div>

              {referenceImages.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRefSearch("");
                      setShowRefModal(true);
                    }}
                    className="flex flex-col items-center justify-center py-4 rounded-xl border border-dashed border-[#155E47]/70 bg-[#155E47]/15 hover:bg-[#155E47]/25 transition-colors text-center px-3"
                  >
                    <Sparkles className="w-5 h-5 text-[#D4FF00] mb-1.5" />
                    <span className="text-xs font-semibold text-white">Pick from Dr. Kaka Obsidian Vault</span>
                    <span className="text-[10px] text-zinc-400 mt-0.5">
                      {totalVaultRefs} curated refs (Mike Diamonds, William Li, ZOE, Stacy Sims...)
                    </span>
                  </button>
                  <label className="cursor-pointer flex flex-col items-center justify-center py-4 rounded-xl border border-dashed border-white/[0.12] bg-[#090A0C]/60 hover:border-[#D4FF00]/40 transition-colors text-center px-3">
                    <Upload className="w-5 h-5 text-zinc-500 mb-1.5" />
                    <span className="text-xs font-medium text-zinc-300">Upload Local Reference</span>
                    <span className="text-[10px] text-zinc-500 mt-0.5">Any custom screenshot or PSD export</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleReferenceUpload} />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {referenceImages.map((ref) => (
                    <div key={ref.id} className="rounded-xl bg-[#090A0C] border border-white/[0.08] p-2 space-y-1.5 relative group">
                      <button
                        onClick={() => setReferenceImages((p) => p.filter((x) => x.id !== ref.id))}
                        className="absolute top-2 right-2 z-10 p-1 rounded-md bg-black/80 text-zinc-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove reference"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <div className="relative">
                        <img
                          src={ref.src}
                          alt={ref.name}
                          onClick={() => setLightboxUrl(ref.src)}
                          className="w-full h-24 object-cover rounded-lg cursor-zoom-in"
                        />
                        {ref.creator && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-medium text-[#D4FF00] max-w-[90%] truncate">
                            {ref.creator}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-300 font-medium truncate" title={ref.name}>
                        {ref.name}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {["Layout", "Text & Contrast", "Metaphor", "Mood"].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              setReferenceImages((p) =>
                                p.map((x) => (x.id === ref.id ? { ...x, note: `${tag} reference` } : x))
                              )
                            }
                            className="px-1.5 py-0.5 rounded bg-[#111318] hover:bg-white/[0.1] text-[9px] text-zinc-400 border border-white/[0.06]"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={ref.note}
                        onChange={(e) =>
                          setReferenceImages((p) =>
                            p.map((x) => (x.id === ref.id ? { ...x, note: e.target.value } : x))
                          )
                        }
                        placeholder="Why this reference? (e.g. Layout, Text contrast)"
                        className="w-full px-2 py-1 rounded bg-[#111318] border border-white/[0.06] text-[10px] text-zinc-300 focus:outline-none focus:border-[#D4FF00]/50"
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. Client / Character Images */}
            <section className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-[#D4FF00]" />
                  3. Client / Character Image ({characterImages.length})
                </h2>
                <label className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-medium text-white border border-white/[0.1]">
                  <Upload className="w-3.5 h-3.5 text-[#D4FF00]" /> Upload Face / Photo
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleCharacterUpload} />
                </label>
              </div>

              {savedCharacters.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Saved Client Frames (1-Click Attach)
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {savedCharacters.map((c) => {
                      const active = characterImages.some((x) => x.id === c.id);
                      return (
                        <button
                          key={c.id}
                          onClick={() => toggleSavedCharacter(c)}
                          className={`shrink-0 rounded-xl p-1 border text-left transition-all w-28 ${
                            active
                              ? "border-[#D4FF00] bg-[#D4FF00]/10"
                              : "border-white/[0.08] bg-[#090A0C] hover:border-white/25"
                          }`}
                        >
                          <img src={c.src} alt={c.label} className="w-full h-14 object-cover rounded-lg" />
                          <div className="text-[10px] text-zinc-300 truncate mt-1 px-0.5 flex items-center justify-between">
                            <span className="truncate">{c.label}</span>
                            {active && <Check className="w-3 h-3 text-[#D4FF00] shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {characterImages.filter((c) => !savedCharacters.some((s) => s.id === c.id)).length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {characterImages
                    .filter((c) => !savedCharacters.some((s) => s.id === c.id))
                    .map((c) => (
                      <div key={c.id} className="relative rounded-xl overflow-hidden border border-[#D4FF00]/40 group">
                        <img src={c.src} alt={c.label} className="w-full h-20 object-cover" />
                        <button
                          onClick={() => setCharacterImages((p) => p.filter((x) => x.id !== c.id))}
                          className="absolute top-1 right-1 p-1 rounded bg-black/80 text-white opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </section>

            {/* 4. Client Branding Files, Typography, Fonts & AI Skills */}
            <section className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <Palette className="w-3.5 h-3.5 text-[#D4FF00]" />
                  4. Client Brand Kit, Fonts &amp; AI Skills
                </h2>
                <label className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-medium text-white border border-white/[0.1]">
                  <Upload className="w-3.5 h-3.5 text-[#D4FF00]" /> Upload Font / Skill
                  <input
                    type="file"
                    accept=".ttf,.otf,.woff,.woff2,.md,.txt,.json"
                    multiple
                    className="hidden"
                    onChange={handleBrandFileUpload}
                  />
                </label>
              </div>

              {/* Client Preset Pills */}
              <div className="flex flex-wrap gap-1.5">
                {brandPresets.map((bp) => (
                  <button
                    key={bp.id}
                    onClick={() => applyPreset(bp)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                      selectedPresetId === bp.id
                        ? "bg-white/[0.14] text-white border-[#D4FF00]/60"
                        : "bg-[#090A0C] text-zinc-400 border-white/[0.06] hover:text-white"
                    }`}
                  >
                    {bp.clientName.split(" (")[0]}
                  </button>
                ))}
              </div>

              {/* Fonts & Typography */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-zinc-500 flex items-center gap-1 mb-1">
                    <Type className="w-3 h-3" /> Primary Font
                  </label>
                  <input
                    type="text"
                    value={primaryFont}
                    onChange={(e) => setPrimaryFont(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#090A0C] border border-white/[0.08] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 flex items-center gap-1 mb-1">
                    <Type className="w-3 h-3" /> Accent Font
                  </label>
                  <input
                    type="text"
                    value={secondaryFont}
                    onChange={(e) => setSecondaryFont(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#090A0C] border border-white/[0.08] text-xs text-white"
                  />
                </div>
              </div>

              <textarea
                rows={2}
                value={typographyRules}
                onChange={(e) => setTypographyRules(e.target.value)}
                placeholder="Typography & Brand Guidelines (e.g. Title Case only, anti-jargon rules...)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#090A0C] border border-white/[0.08] text-[11px] text-zinc-300"
              />

              {/* Color Swatches */}
              <div className="flex flex-wrap items-center gap-2">
                {palette.map((col, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#090A0C] border border-white/[0.08]"
                  >
                    <input
                      type="color"
                      value={col.hex}
                      onChange={(e) =>
                        setPalette((p) => p.map((c, i) => (i === idx ? { ...c, hex: e.target.value } : c)))
                      }
                      className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="text-[10px] text-zinc-300">{col.name}</span>
                    <span className="text-[10px] font-mono text-zinc-500">{col.hex}</span>
                  </div>
                ))}
                <button
                  onClick={() => setPalette((p) => [...p, { name: "Accent", hex: "#D4FF00" }])}
                  className="p-1.5 rounded-lg bg-[#090A0C] border border-white/[0.08] text-zinc-400 hover:text-white"
                  title="Add brand color"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {/* Attached AI Skills & Uploaded Brand Docs / Fonts */}
              <div className="space-y-2 pt-1 border-t border-white/[0.06]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                    <FileText className="w-3 h-3 text-[#D4FF00]" />
                    Attached AI Skills ({selectedSkillIds.length}) &amp; Fonts ({uploadedFonts.length})
                  </span>
                  <button
                    onClick={() => setShowSkillDrawer(!showSkillDrawer)}
                    className="text-[11px] text-[#D4FF00] hover:underline"
                  >
                    {showSkillDrawer ? "Done Selecting" : "Browse Local Skills"}
                  </button>
                </div>

                {selectedSkillIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSkillIds.map((id) => {
                      const sk = skills.find((s) => s.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#155E47]/30 border border-[#155E47]/60 text-[10px] text-emerald-200"
                        >
                          {sk?.name || id}
                          <button
                            onClick={() => setSelectedSkillIds((p) => p.filter((x) => x !== id))}
                            className="hover:text-white"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {uploadedFonts.map((f) => (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-1 mr-1.5 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-[10px] text-amber-200"
                  >
                    Font: {f.name}
                    <button onClick={() => setUploadedFonts((p) => p.filter((x) => x.id !== f.id))}>
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}

                {customBrandFiles.map((bf) => (
                  <span
                    key={bf.id}
                    className="inline-flex items-center gap-1 mr-1.5 px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-[10px] text-sky-200"
                  >
                    Doc: {bf.name}
                    <button onClick={() => setCustomBrandFiles((p) => p.filter((x) => x.id !== bf.id))}>
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}

                {showSkillDrawer && (
                  <div className="p-2.5 rounded-xl bg-[#090A0C] border border-white/[0.1] space-y-2 max-h-48 overflow-y-auto">
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      placeholder="Filter local AI skills & rules..."
                      className="w-full px-2.5 py-1 rounded-lg bg-[#111318] border border-white/[0.08] text-[11px] text-white"
                    />
                    <div className="space-y-1">
                      {filteredSkills.map((sk) => {
                        const checked = selectedSkillIds.includes(sk.id);
                        return (
                          <button
                            key={sk.id}
                            onClick={() =>
                              setSelectedSkillIds((p) =>
                                checked ? p.filter((x) => x !== sk.id) : [...p, sk.id]
                              )
                            }
                            className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] flex items-center justify-between border ${
                              checked
                                ? "bg-[#D4FF00]/10 border-[#D4FF00]/40 text-white"
                                : "bg-transparent border-transparent hover:bg-white/[0.04] text-zinc-400"
                            }`}
                          >
                            <span className="truncate pr-2">
                              <span className="text-[9px] uppercase text-zinc-500 mr-1.5">[{sk.kind}]</span>
                              {sk.name}
                            </span>
                            {checked && <Check className="w-3.5 h-3.5 text-[#D4FF00] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Model + Generate Button */}
            <section className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="px-2.5 py-2 rounded-xl bg-[#090A0C] border border-white/[0.08] text-xs text-white"
                >
                  {MODEL_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <select
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                  className="px-2.5 py-2 rounded-xl bg-[#090A0C] border border-white/[0.08] text-xs text-white"
                >
                  <option value="1K">1K Resolution</option>
                  <option value="2K">2K High-Res</option>
                  <option value="4K">4K Ultra-HD</option>
                </select>
              </div>

              <input
                type="password"
                value={apiKeyOverride}
                onChange={(e) => {
                  const v = e.target.value;
                  setApiKeyOverride(v);
                  try {
                    if (v.trim()) localStorage.setItem("thumb_studio_gemini_key", v.trim());
                    else localStorage.removeItem("thumb_studio_gemini_key");
                  } catch {}
                }}
                placeholder="Optional Billed Gemini API Key override (uses Agent OS .env by default)"
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#090A0C] border border-white/[0.08] text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-[#D4FF00]/50"
              />

              <button
                onClick={() => runGeneration("create")}
                disabled={isGenerating || loadingLib}
                className="w-full py-3 rounded-xl bg-[#D4FF00] hover:bg-[#c5f000] disabled:opacity-50 text-black font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_8px_24px_rgba(212,255,0,0.2)]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Designing Thumbnail...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" /> Generate New Thumbnail
                  </>
                )}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={saveConceptBrief}
                  className="py-2.5 px-3 rounded-xl bg-[#155E47]/40 hover:bg-[#155E47]/70 text-white font-semibold text-xs border border-[#155E47] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Save className="w-3.5 h-3.5 text-[#D4FF00]" />
                  <span>{briefSaveStatus || "Save Concept Plan"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAntigravityMode(activeVersion && refinePrompt.trim() ? "refine" : "create");
                    setIsAntigravityModalOpen(true);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#14171E] hover:bg-[#1B202A] text-zinc-200 font-semibold text-xs border border-white/[0.1] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4FF00]" />
                  <span>Send Brief to Antigravity</span>
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT: Canvas Preview, Refinement & Version History (7 cols) */}
          <div className="xl:col-span-7 space-y-4">
            {/* Main Theater */}
            <div className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#D4FF00]" />
                  <span className="text-sm font-semibold text-white">
                    {activeSession ? activeSession.title : "Thumbnail Preview Canvas"}
                  </span>
                  {activeVersion && (
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.08] text-[10px] font-mono text-[#D4FF00]">
                      v{activeVersion.version} · {activeVersion.modelUsed}
                    </span>
                  )}
                </div>

                {activeVersion && (
                  <a
                    href={activeVersion.imageUrl}
                    download={`thumbnail_v${activeVersion.version}.png`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-xs font-medium text-white border border-white/[0.1]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4FF00]" /> Download PNG
                  </a>
                )}
              </div>

              {/* Canvas Frame */}
              <div className="w-full rounded-xl bg-[#090A0C] border border-white/[0.08] min-h-[380px] flex items-center justify-center overflow-hidden p-3 relative">
                {isGenerating && (
                  <div className="absolute inset-0 z-20 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-[#D4FF00]" />
                    <span className="text-xs font-medium text-zinc-200">
                      Compositing references, character likeness &amp; brand rules...
                    </span>
                  </div>
                )}

                {activeVersion ? (
                  <img
                    src={activeVersion.imageUrl}
                    alt={`Thumbnail v${activeVersion.version}`}
                    className="max-h-[500px] w-auto rounded-lg shadow-2xl object-contain"
                  />
                ) : (
                  <div className="text-center space-y-2 max-w-md px-4">
                    <Sparkles className="w-8 h-8 text-zinc-600 mx-auto" />
                    <div className="text-sm font-semibold text-zinc-300">Ready To Design</div>
                    <p className="text-xs text-zinc-500">
                      Attach reference images, select Dr Kaka or upload a client character photo, pick your brand
                      skills/fonts, and describe or speak your thumbnail concept.
                    </p>
                  </div>
                )}
              </div>

              {/* Iterative Refinement Bar */}
              {activeVersion && (
                <div className="p-3.5 rounded-xl bg-[#090A0C] border border-[#D4FF00]/25 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#D4FF00] flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5" />
                      Refine v{activeVersion.version} Until Satisfied
                    </span>
                    <div className="flex items-center gap-1.5">
                      {recordingTarget === "refine" ? (
                        <button
                          onClick={stopRecording}
                          className="flex items-center gap-1 px-2 py-1 rounded-md bg-red-500 text-white text-[10px] font-semibold animate-pulse"
                        >
                          <Square className="w-2.5 h-2.5" /> Stop ({recordSeconds}s)
                        </button>
                      ) : (
                        <button
                          onClick={() => startRecording("refine")}
                          className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 text-[10px]"
                        >
                          <Mic className="w-3 h-3 text-[#D4FF00]" /> Voice Refine
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {REFINE_QUICK_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => setRefinePrompt((p) => (p ? `${p}; ${chip}` : chip))}
                        className="px-2 py-1 rounded-md bg-[#111318] hover:bg-white/[0.08] border border-white/[0.06] text-[10px] text-zinc-300"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={refinePrompt}
                      onChange={(e) => setRefinePrompt(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && runGeneration("refine")}
                      placeholder="What should change in the next iteration? (e.g. Make 'OZEMPIC?' bigger in orange Playfair Italic)"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#111318] border border-white/[0.08] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4FF00]/60"
                    />
                    <button
                      onClick={() => runGeneration("refine")}
                      disabled={isGenerating}
                      className="px-4 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c5f000] disabled:opacity-50 text-black font-bold text-xs flex items-center gap-1.5 shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refine
                    </button>
                  </div>
                </div>
              )}

              {/* Version Filmstrip */}
              {activeSession && activeSession.versions.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                  <div className="text-[11px] font-semibold text-zinc-400">
                    Iterations ({activeSession.versions.length})
                  </div>
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {activeSession.versions.map((ver) => {
                      const isSel = ver.id === activeVersion?.id;
                      return (
                        <button
                          key={ver.id}
                          onClick={() => setActiveVersionId(ver.id)}
                          className={`shrink-0 w-36 rounded-xl p-1.5 border text-left transition-all ${
                            isSel
                              ? "border-[#D4FF00] bg-[#D4FF00]/10"
                              : "border-white/[0.08] bg-[#090A0C] hover:border-white/25"
                          }`}
                        >
                          <img src={ver.imageUrl} alt={ver.id} className="w-full h-20 object-cover rounded-lg" />
                          <div className="flex items-center justify-between mt-1 px-0.5">
                            <span className="text-[10px] font-bold text-white">v{ver.version}</span>
                            <span className="text-[9px] text-zinc-500 uppercase">{ver.mode}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Saved Thumbnail Sessions History */}
            <div className="rounded-2xl bg-[#111318] border border-white/[0.07] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <History className="w-3.5 h-3.5 text-[#D4FF00]" />
                  Saved Thumbnail Sessions ({sessions.length})
                </h3>
                <button
                  onClick={() => {
                    setActiveSessionId(null);
                    setActiveVersionId(null);
                  }}
                  className="text-[11px] text-[#D4FF00] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> New Canvas
                </button>
              </div>

              {sessions.length === 0 ? (
                <div className="text-xs text-zinc-500 py-3">No saved thumbnail sessions yet.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {sessions.map((sess) => {
                    const latest = sess.versions[sess.versions.length - 1];
                    const isSel = sess.id === activeSessionId;
                    return (
                      <div
                        key={sess.id}
                        className={`rounded-xl p-2 border transition-all cursor-pointer group relative ${
                          isSel
                            ? "border-[#D4FF00]/70 bg-[#D4FF00]/5"
                            : "border-white/[0.07] bg-[#090A0C] hover:border-white/20"
                        }`}
                        onClick={() => {
                          setActiveSessionId(sess.id);
                          if (latest) setActiveVersionId(latest.id);
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSession(sess.id);
                          }}
                          className="absolute top-2 right-2 p-1 rounded bg-black/80 text-zinc-400 hover:text-red-400 opacity-0 group-hover:opacity-100"
                          title="Delete session"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                        {latest && (
                          <img src={latest.imageUrl} alt={sess.title} className="w-full h-24 object-cover rounded-lg mb-2" />
                        )}
                        <div className="text-xs font-semibold text-white truncate">{sess.title}</div>
                        <div className="text-[10px] text-zinc-500 flex items-center justify-between mt-0.5">
                          <span>{sess.clientName}</span>
                          <span>{sess.versions.length} versions</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ThumbnailSyncModal
        isOpen={isAntigravityModalOpen}
        onClose={() => setIsAntigravityModalOpen(false)}
        brief={{
          sessionTitle,
          mode: antigravityMode,
          prompt,
          refinePrompt,
          aspectRatio,
          imageSize,
          clientName,
          primaryFont,
          secondaryFont,
          typographyRules,
          palette,
          selectedSkillNames: skills
            .filter((s) => selectedSkillIds.includes(s.id))
            .map((s) => s.name),
          uploadedFontNames: uploadedFonts.map((f) => f.name),
          customBrandDocNames: customBrandFiles.map((b) => b.name),
          referenceNotes: referenceImages.map((r) => ({
            name: r.name,
            note: r.note,
            creator: r.creator,
            obsidianPath: r.obsidianPath,
            webUrl: r.src.startsWith("data:") ? "(inline upload)" : r.src,
          })),
          characterLabels: characterImages.map((c) => c.label),
          baseThumbnailUrl: antigravityMode === "refine" ? activeVersion?.imageUrl : null,
        }}
      />

      {/* Dr. Kaka Obsidian Reference Thumbnail Picker Modal */}
      {showRefModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-6xl max-h-[90vh] bg-[#12161C] border border-white/[0.12] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/[0.08]">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4FF00]" />
                  Dr. Kaka Reference Thumbnail Vault (Obsidian Canvas Synced)
                </h2>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Click one or multiple thumbnails to select them for your main design brief
                  {obsidianCanvasPath ? ` · Vault: 01-Dr-Kaka-Reference-Thumbnails.canvas` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={refSearch}
                    onChange={(e) => setRefSearch(e.target.value)}
                    placeholder="Search title or channel..."
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-[#090A0C] border border-white/[0.12] text-xs text-white focus:outline-none focus:border-[#D4FF00]/60"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowRefModal(false)}
                  className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Channel Tabs */}
            <div className="flex flex-wrap gap-1.5 px-5 py-2.5 border-b border-white/[0.06] bg-[#0D1014]">
              <button
                type="button"
                onClick={() => setActiveRefTab("all")}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                  activeRefTab === "all"
                    ? "bg-[#155E47] border-[#155E47] text-white"
                    : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white"
                }`}
              >
                All References ({totalVaultRefs})
              </button>
              {referenceGroups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveRefTab(g.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                    activeRefTab === g.id
                      ? "bg-[#155E47] border-[#155E47] text-white"
                      : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white"
                  }`}
                >
                  {g.title.replace(/\s*\(.*?\)/g, "")} ({g.items.length})
                </button>
              ))}
            </div>

            {/* Thumbnail Grid */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {visibleCatalogItems.map((it) => {
                const isSelected = referenceImages.some((r) => r.id === it.id || r.src === it.webUrl);
                return (
                  <div
                    key={it.id}
                    onClick={() => toggleVaultReference(it)}
                    className={`group cursor-pointer rounded-xl overflow-hidden border transition-all flex flex-col ${
                      isSelected
                        ? "bg-[#D4FF00]/10 border-[#D4FF00] shadow-[0_0_0_1px_rgba(212,255,0,0.4)]"
                        : "bg-[#181C24] border-white/[0.08] hover:border-white/30"
                    }`}
                  >
                    <div className="relative aspect-video w-full bg-black overflow-hidden">
                      <img
                        loading="lazy"
                        src={it.webUrl}
                        alt={it.label}
                        className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxUrl(it.webUrl);
                        }}
                        className="absolute bottom-1.5 right-1.5 p-1.5 rounded-md bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Zoom thumbnail"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-md bg-[#D4FF00] text-black text-[10px] font-bold flex items-center gap-1">
                          <Check className="w-3 h-3" /> Selected
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                      <div className="text-[11px] font-medium text-zinc-100 line-clamp-2 leading-snug">
                        {it.label}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">{it.creator}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0D1014] flex items-center justify-between">
              <div className="text-xs text-zinc-300">
                <b className="text-[#D4FF00]">{referenceImages.length}</b> reference{" "}
                {referenceImages.length === 1 ? "image" : "images"} selected for generation
              </div>
              <button
                type="button"
                onClick={() => setShowRefModal(false)}
                className="px-4 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c5f000] text-black font-bold text-xs"
              >
                Attach Selected ({referenceImages.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Zoom Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out"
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
