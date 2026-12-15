"use client";

import React, { useState, useEffect, useMemo } from "react";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import { PROJECT_STAGES, useProjectStages } from "@/lib/project-stages";
import { useProjectTasks } from "@/lib/project-tasks";
import {
  Plus,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  Trash2,
  Share2,
  Check,
  Briefcase,
  Video,
} from "lucide-react";

type Platform = "YouTube" | "Instagram" | "TikTok" | "X" | "LinkedIn";
type WorkCategory = "Client" | "Personal";

interface TrackedVideo {
  id: string;
  title: string;
  client: string;
  category: WorkCategory;
  platform: Platform;
  url: string;
  thumbnailUrl?: string;
  views: number;
  likes: number;
  comments: number;
  notes?: string;
}

const STORAGE_KEY = "motion_studio_video_analytics_v1";

const DEFAULT_VIDEOS: TrackedVideo[] = [
  {
    id: "vid_1",
    title: "OpenAI Downsizes $20B Round",
    client: "Growithkeda",
    category: "Personal",
    platform: "Instagram",
    url: "https://www.instagram.com/reel/DfkS2yOD7Wb/",
    thumbnailUrl: "/videos/growithkeda/openai-downsizes/scene_01_hook.jpg",
    views: 0,
    likes: 0,
    comments: 0,
    notes: "9:16 kinetic editorial reel",
  },
];

const PLATFORM_STYLES: Record<Platform, string> = {
  YouTube: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Instagram: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
  TikTok: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  X: "bg-zinc-700/60 text-zinc-200 border-white/15",
  LinkedIn: "bg-sky-500/15 text-sky-300 border-sky-500/30",
};

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export default function AnalyticsPage() {
  const { getStage } = useProjectStages();
  const { tasks } = useProjectTasks();

  const [videos, setVideos] = useState<TrackedVideo[]>(DEFAULT_VIDEOS);
  const [portfolioMode, setPortfolioMode] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [platformFilter, setPlatformFilter] = useState<"All" | Platform>("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | WorkCategory>("All");

  // Add video form
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("Dr Kaka");
  const [category, setCategory] = useState<WorkCategory>("Client");
  const [platform, setPlatform] = useState<Platform>("YouTube");
  const [url, setUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [views, setViews] = useState("0");
  const [likes, setLikes] = useState("0");
  const [comments, setComments] = useState("0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("portfolio") === "1") {
        setPortfolioMode(true);
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setVideos(parsed);
      }
    } catch {}
  }, []);

  const persist = (next: TrackedVideo[]) => {
    setVideos(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const item: TrackedVideo = {
      id: `vid_${Date.now()}`,
      title: title.trim(),
      client: client.trim() || "Personal",
      category,
      platform,
      url: url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`,
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      views: Math.max(0, parseInt(views, 10) || 0),
      likes: Math.max(0, parseInt(likes, 10) || 0),
      comments: Math.max(0, parseInt(comments, 10) || 0),
      notes: notes.trim() || undefined,
    };
    persist([item, ...videos]);
    setTitle("");
    setUrl("");
    setThumbnailUrl("");
    setViews("0");
    setLikes("0");
    setComments("0");
    setNotes("");
    setShowAddForm(false);
  };

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/analytics?portfolio=1`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const filteredVideos = useMemo(
    () =>
      videos.filter((v) => {
        const okPlat = platformFilter === "All" || v.platform === platformFilter;
        const okCat = categoryFilter === "All" || v.category === categoryFilter;
        return okPlat && okCat;
      }),
    [videos, platformFilter, categoryFilter]
  );

  const videoStats = useMemo(() => {
    const totalViews = filteredVideos.reduce((acc, v) => acc + v.views, 0);
    const totalLikes = filteredVideos.reduce((acc, v) => acc + v.likes, 0);
    const avgViews =
      filteredVideos.length > 0 ? Math.round(totalViews / filteredVideos.length) : 0;
    return {
      count: filteredVideos.length,
      totalViews,
      totalLikes,
      avgViews,
    };
  }, [filteredVideos]);

  const pipelineStats = useMemo(() => {
    const activeProjects = INITIAL_PROJECTS.filter((p) => getStage(p) !== "archived");
    const openTasks = tasks.filter((t) => t.status !== "done").length;
    const byStage = PROJECT_STAGES.map((stage) => ({
      ...stage,
      count: INITIAL_PROJECTS.filter((p) => getStage(p) === stage.id).length,
    }));
    return { activeCount: activeProjects.length, openTasks, byStage };
  }, [getStage, tasks]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {portfolioMode ? "Video Editing Portfolio" : "Analytics & Video Portfolio"}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {portfolioMode
              ? "Published client and personal video edits with live performance metrics"
              : "Track edited video performance and share as a clean employer portfolio"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPortfolioMode(!portfolioMode)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
              portfolioMode
                ? "bg-white/[0.1] text-white border-white/20"
                : "bg-[#111318] text-zinc-300 border-white/[0.06] hover:text-white"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-[#D4FF00]" />
            <span>{portfolioMode ? "Exit Portfolio View" : "Portfolio View"}</span>
          </button>

          <button
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111318] hover:bg-[#1A1D24] text-zinc-200 text-xs font-medium border border-white/[0.06] transition-colors"
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-zinc-400" />
            )}
            <span>{copiedShare ? "Share Link Copied!" : "Copy Share Link"}</span>
          </button>

          {!portfolioMode && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Video</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Performance KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Published Videos</span>
          <span className="text-3xl font-bold text-white mt-1 block">{videoStats.count}</span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Total Views</span>
          <span className="text-3xl font-bold text-[#D4FF00] mt-1 block">
            {formatCompact(videoStats.totalViews)}
          </span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Total Likes</span>
          <span className="text-3xl font-bold text-emerald-400 mt-1 block">
            {formatCompact(videoStats.totalLikes)}
          </span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Avg. Views / Video</span>
          <span className="text-3xl font-bold text-sky-400 mt-1 block">
            {formatCompact(videoStats.avgViews)}
          </span>
        </div>
      </div>

      {/* Add Edited Video Form */}
      {!portfolioMode && showAddForm && (
        <form
          onSubmit={handleAddVideo}
          className="p-5 rounded-2xl bg-[#0F1115] border border-white/[0.08] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Video title (e.g. 'GLP-1 Lifestyle Guide')..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
            />
            <input
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Client / Brand (e.g. Dr Kaka, Personal)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkCategory)}
                aria-label="Work category"
                className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06]"
              >
                <option value="Client" className="bg-[#111318]">Client Work</option>
                <option value="Personal" className="bg-[#111318]">Personal Brand</option>
              </select>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                aria-label="Platform"
                className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06]"
              >
                <option value="YouTube" className="bg-[#111318]">YouTube</option>
                <option value="Instagram" className="bg-[#111318]">Instagram</option>
                <option value="TikTok" className="bg-[#111318]">TikTok</option>
                <option value="X" className="bg-[#111318]">X / Twitter</option>
                <option value="LinkedIn" className="bg-[#111318]">LinkedIn</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Video URL (https://youtube.com/..., https://instagram.com/reel/...)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
            />
            <input
              type="text"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="Optional Thumbnail URL (/out/glp1lifestyle/scene_01.jpg or https://...)..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              type="number"
              min="0"
              value={views}
              onChange={(e) => setViews(e.target.value)}
              placeholder="Views"
              className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
            />
            <input
              type="number"
              min="0"
              value={likes}
              onChange={(e) => setLikes(e.target.value)}
              placeholder="Likes"
              className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
            />
            <input
              type="number"
              min="0"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Comments"
              className="bg-[#14171E] text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Result / Role note..."
              className="bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D4FF00] text-black font-bold text-xs"
            >
              Save Video
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/[0.06]">
          {(["All", "Client", "Personal"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                categoryFilter === cat
                  ? "bg-white/[0.1] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {cat === "All" ? "All Work" : `${cat}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(["All", "YouTube", "Instagram", "TikTok", "X", "LinkedIn"] as const).map((plat) => (
            <button
              key={plat}
              onClick={() => setPlatformFilter(plat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                platformFilter === plat
                  ? "bg-white/[0.09] text-white border-white/15"
                  : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200"
              }`}
            >
              {plat}
            </button>
          ))}
        </div>
      </div>

      {/* Video Portfolio & Performance Grid */}
      {filteredVideos.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-[#0F1115] border border-white/[0.06] text-xs text-zinc-500">
          No videos match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVideos.map((vid) => (
            <div
              key={vid.id}
              className="group bg-[#0F1115] border border-white/[0.07] hover:border-white/20 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors"
            >
              {/* Thumbnail */}
              <div className="relative h-44 bg-[#14171E] border-b border-white/[0.06] overflow-hidden flex items-center justify-center">
                {vid.thumbnailUrl ? (
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <Video className="w-8 h-8 text-zinc-600" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/80 via-transparent to-black/30" />

                <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-black/75 text-zinc-100 border border-white/10">
                  {vid.client} • {vid.category}
                </span>

                <span
                  className={`absolute top-3 right-3 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    PLATFORM_STYLES[vid.platform]
                  }`}
                >
                  {vid.platform}
                </span>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white leading-snug">{vid.title}</h3>
                    {!portfolioMode && (
                      <button
                        onClick={() => persist(videos.filter((v) => v.id !== vid.id))}
                        className="text-zinc-600 hover:text-rose-400 shrink-0"
                        title="Remove video"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {vid.notes && <p className="text-xs text-zinc-400 mt-1">{vid.notes}</p>}
                </div>

                {/* Performance Metrics + Link */}
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3 text-zinc-300">
                    {portfolioMode ? (
                      <>
                        <span className="flex items-center gap-1" title="Views">
                          <Eye className="w-3.5 h-3.5 text-zinc-500" />
                          {formatCompact(vid.views)}
                        </span>
                        <span className="flex items-center gap-1" title="Likes">
                          <Heart className="w-3.5 h-3.5 text-zinc-500" />
                          {formatCompact(vid.likes)}
                        </span>
                        <span className="flex items-center gap-1" title="Comments">
                          <MessageCircle className="w-3.5 h-3.5 text-zinc-500" />
                          {formatCompact(vid.comments)}
                        </span>
                      </>
                    ) : (
                      <>
                        <label className="flex items-center gap-1 text-[11px] text-zinc-400">
                          <Eye className="w-3.5 h-3.5 text-zinc-500" />
                          <input
                            type="number"
                            min="0"
                            value={vid.views}
                            onChange={(e) =>
                              persist(
                                videos.map((v) =>
                                  v.id === vid.id
                                    ? { ...v, views: parseInt(e.target.value, 10) || 0 }
                                    : v
                                )
                              )
                            }
                            aria-label={`Views for ${vid.title}`}
                            className="w-16 bg-[#14171E] text-zinc-200 rounded px-1.5 py-0.5 border border-white/[0.06] text-[11px]"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-[11px] text-zinc-400">
                          <Heart className="w-3.5 h-3.5 text-zinc-500" />
                          <input
                            type="number"
                            min="0"
                            value={vid.likes}
                            onChange={(e) =>
                              persist(
                                videos.map((v) =>
                                  v.id === vid.id
                                    ? { ...v, likes: parseInt(e.target.value, 10) || 0 }
                                    : v
                                )
                              )
                            }
                            aria-label={`Likes for ${vid.title}`}
                            className="w-14 bg-[#14171E] text-zinc-200 rounded px-1.5 py-0.5 border border-white/[0.06] text-[11px]"
                          />
                        </label>
                      </>
                    )}
                  </div>

                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D4FF00] hover:underline shrink-0"
                  >
                    <span>Watch</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Internal Pipeline Summary (Hidden in Employer Portfolio View) */}
      {!portfolioMode && (
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Studio Pipeline Snapshot</h2>
            <span className="text-xs text-zinc-400">
              {pipelineStats.activeCount} active projects • {pipelineStats.openTasks} open tasks
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {pipelineStats.byStage.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-xl bg-[#14171E] border border-white/[0.05] text-xs"
              >
                <span className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dotClass}`} />
                  {s.label}
                </span>
                <span className="text-lg font-bold text-white mt-1 block">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
