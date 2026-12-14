"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SceneViewer from "@/components/SceneViewer";
import FeedbackPanel from "@/components/FeedbackPanel";
import SyncModal from "@/components/SyncModal";
import CapCutExportModal from "@/components/CapCutExportModal";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import { Project, Scene, SceneFeedback, ReviewStatus, VisualAnnotation, ProjectStage } from "@/lib/types";
import { PROJECT_STAGES, getStageMeta, useProjectStages } from "@/lib/project-stages";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Layers,
  Check,
  Target,
  Trash2,
  RotateCcw,
  Undo2,
  Film,
  Archive,
} from "lucide-react";

export default function ProjectReviewPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  // Find project
  const project = INITIAL_PROJECTS.find((p) => p.id === projectId) || INITIAL_PROJECTS[0];

  const [activeScenes, setActiveScenes] = useState<Scene[]>(project.scenes);
  const [deletedScenes, setDeletedScenes] = useState<Scene[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load saved custom scenes / deleted scenes from localStorage
  useEffect(() => {
    try {
      const savedScenes = localStorage.getItem(`project_active_scenes_${project.id}`);
      if (savedScenes) {
        setActiveScenes(JSON.parse(savedScenes));
      }
      const savedDeleted = localStorage.getItem(`project_deleted_scenes_${project.id}`);
      if (savedDeleted) {
        setDeletedScenes(JSON.parse(savedDeleted));
      }
    } catch (e) {
      console.warn("Storage access failed", e);
    }
  }, [project.id]);

  const handleDeleteCurrentScene = () => {
    if (activeScenes.length <= 1) {
      alert("A project must keep at least one active scene.");
      return;
    }
    const target = activeScenes[currentSceneIndex] || activeScenes[0];
    const nextScenes = activeScenes.filter((s) => s.id !== target.id);
    const nextDeleted = [...deletedScenes, target];

    setActiveScenes(nextScenes);
    setDeletedScenes(nextDeleted);

    try {
      localStorage.setItem(`project_active_scenes_${project.id}`, JSON.stringify(nextScenes));
      localStorage.setItem(`project_deleted_scenes_${project.id}`, JSON.stringify(nextDeleted));
    } catch (e) {}

    if (currentSceneIndex >= nextScenes.length) {
      setCurrentSceneIndex(nextScenes.length - 1);
    }

    setToastMessage(`Scene ${target.id} discarded from render queue (AI credits saved).`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleRestoreLastDeleted = () => {
    if (deletedScenes.length === 0) return;
    const restored = deletedScenes[deletedScenes.length - 1];
    const nextDeleted = deletedScenes.slice(0, -1);
    const nextScenes = [...activeScenes, restored].sort((a, b) => a.id - b.id);

    setActiveScenes(nextScenes);
    setDeletedScenes(nextDeleted);

    try {
      localStorage.setItem(`project_active_scenes_${project.id}`, JSON.stringify(nextScenes));
      localStorage.setItem(`project_deleted_scenes_${project.id}`, JSON.stringify(nextDeleted));
    } catch (e) {}

    const newIdx = nextScenes.findIndex((s) => s.id === restored.id);
    if (newIdx !== -1) setCurrentSceneIndex(newIdx);

    setToastMessage(`Restored Scene ${restored.id} to active render queue.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleRestoreAllScenes = () => {
    setActiveScenes(project.scenes);
    setDeletedScenes([]);
    try {
      localStorage.removeItem(`project_active_scenes_${project.id}`);
      localStorage.removeItem(`project_deleted_scenes_${project.id}`);
    } catch (e) {}
    setToastMessage("All original animation scenes restored.");
    setTimeout(() => setToastMessage(null), 4000);
  };

  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [feedbacks, setFeedbacks] = useState<Record<number, SceneFeedback>>({});
  const [isSyncModalOpen, setIsSyncModalOpen] = useState<boolean>(false);
  const [isCapCutModalOpen, setIsCapCutModalOpen] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const { getStage, setStage } = useProjectStages();
  const currentStage = getStage(project);
  const stageMeta = getStageMeta(currentStage);

  // Load saved feedbacks from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`motion_feedback_${project.id}`);
      if (saved) {
        setFeedbacks(JSON.parse(saved));
      } else {
        // Initialize default empty feedback states
        const initialMap: Record<number, SceneFeedback> = {};
        project.scenes.forEach((scene) => {
          initialMap[scene.id] = {
            sceneId: scene.id,
            status: "pending",
            voiceTranscript: "",
            hasAudio: false,
            textNotes: "",
            tags: [],
            annotations: [],
            updatedAt: "Initialized",
          };
        });
        setFeedbacks(initialMap);
      }
    } catch (e) {
      console.warn("Storage access failed", e);
    }
    setIsLoaded(true);
  }, [project.id, project.scenes]);

  // Save to localStorage whenever feedback updates
  const handleUpdateFeedback = (updated: SceneFeedback) => {
    setFeedbacks((prev) => {
      const nextState = { ...prev, [updated.sceneId]: updated };
      try {
        localStorage.setItem(`motion_feedback_${project.id}`, JSON.stringify(nextState));
      } catch (e) {
        console.warn("Failed saving feedback to storage", e);
      }
      return nextState;
    });
  };

  const currentScene = activeScenes[currentSceneIndex] || activeScenes[0];
  const currentFeedback: SceneFeedback = feedbacks[currentScene.id] || {
    sceneId: currentScene.id,
    status: "pending",
    voiceTranscript: "",
    hasAudio: false,
    textNotes: "",
    tags: [],
    annotations: [],
    updatedAt: "Initialized",
  };

  // Stats calculation
  const approvedCount = Object.values(feedbacks).filter((f) => f.status === "approved").length;
  const needsEditsCount = Object.values(feedbacks).filter((f) => f.status === "needs_edits").length;
  const pendingCount = activeScenes.length - approvedCount - needsEditsCount;
  const totalPinsCount = Object.values(feedbacks).reduce(
    (acc, f) => acc + (f.annotations?.length || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F0F3F7] flex flex-col justify-between">
      
      {/* Top Navbar */}
      <div>
        <Navbar />

        {/* Project Header */}
        <div className="bg-[#0F1115]/90 border-b border-white/[0.07] px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
            
            {/* Left: Back & Project Title */}
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/"
                className="p-2 rounded-lg bg-[#14171E] border border-white/[0.06] hover:border-white/20 text-zinc-400 hover:text-white transition-colors shrink-0"
                title="Back to Projects"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                  <span className="font-semibold text-emerald-400">{project.client}</span>
                  <span>•</span>
                  <span>{project.format}</span>
                </div>
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                  {project.title}
                </h1>
              </div>
            </div>

            {/* Right: Compact Progress & Primary Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Stage Selector */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#14171E] border border-white/[0.06]">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${stageMeta.dotClass}`} />
                <select
                  value={currentStage}
                  onChange={(e) => setStage(project.id, e.target.value as ProjectStage)}
                  aria-label="Project workflow stage"
                  className={`bg-transparent text-xs font-medium focus:outline-none cursor-pointer ${stageMeta.textClass}`}
                >
                  {PROJECT_STAGES.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#111318] text-zinc-200">
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Archive / Restore */}
              <button
                onClick={() =>
                  setStage(project.id, currentStage === "archived" ? "completed" : "archived")
                }
                className="p-2 rounded-lg bg-[#14171E] hover:bg-white/[0.08] border border-white/[0.06] text-zinc-400 hover:text-white transition-colors"
                title={currentStage === "archived" ? "Restore from archive" : "Archive project"}
              >
                {currentStage === "archived" ? (
                  <RotateCcw className="w-4 h-4" />
                ) : (
                  <Archive className="w-4 h-4" />
                )}
              </button>

              {/* Compact Progress Pill */}
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#14171E] border border-white/[0.06] text-xs">
                <span className="flex items-center gap-1 text-emerald-400 font-semibold" title="Approved">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {approvedCount}/{activeScenes.length}
                </span>
                {needsEditsCount > 0 && (
                  <span className="flex items-center gap-1 text-amber-400 font-semibold" title="Needs edits">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {needsEditsCount}
                  </span>
                )}
                {totalPinsCount > 0 && (
                  <span className="flex items-center gap-1 text-red-400 font-semibold" title="Circled areas">
                    <Target className="w-3.5 h-3.5" />
                    {totalPinsCount}
                  </span>
                )}
              </div>

              {/* Discard Scene (Compact) */}
              <button
                onClick={handleDeleteCurrentScene}
                className="p-2 rounded-lg bg-[#14171E] hover:bg-red-500/15 border border-white/[0.06] hover:border-red-500/30 text-zinc-400 hover:text-red-400 transition-colors"
                title="Discard current scene to save AI credits"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* CapCut Desktop Compiler Trigger */}
              <button
                onClick={() => setIsCapCutModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14171E] hover:bg-[#1E232E] border border-white/[0.08] text-zinc-200 font-medium text-xs transition-colors"
                title="Compile native CapCut Desktop project"
              >
                <Film className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">CapCut</span>
              </button>

              {/* 1-Click Sync Button */}
              <button
                onClick={() => setIsSyncModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D4FF00] hover:bg-[#c4ec00] text-black font-bold text-xs transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-black" />
                <span>Sync Revisions</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scene Filmstrip Selector Strip */}
        <div className="bg-[#090A0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin flex-1 py-0.5">
            {activeScenes.map((scene, idx) => {
              const fb = feedbacks[scene.id];
              const isSelected = idx === currentSceneIndex;
              const status = fb?.status || "pending";
              const pinCount = fb?.annotations?.length || 0;

              return (
                <button
                  key={scene.id}
                  onClick={() => setCurrentSceneIndex(idx)}
                  className={`flex-shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-all relative ${
                    isSelected
                      ? "bg-[#1A1E27] border-[#D4FF00]/70 text-white"
                      : "bg-[#0F1115] border-white/[0.05] hover:border-white/15 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span className="font-semibold">
                    {scene.id.toString().padStart(2, "0")}
                  </span>
                  
                  {pinCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#EF4444] text-[9px] font-bold text-white flex items-center justify-center">
                      {pinCount}
                    </span>
                  )}

                  {status === "approved" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
                  {status === "needs_edits" && pinCount === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                  {status === "pending" && pinCount === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  )}
                </button>
              );
            })}
            </div>

            {/* Excluded Scenes Credit Saver Badge */}
            {deletedScenes.length > 0 && (
              <div className="shrink-0 flex items-center gap-2 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-medium">
                <span>{deletedScenes.length} excluded</span>
                <button
                  onClick={handleRestoreLastDeleted}
                  className="underline hover:text-white font-semibold"
                >
                  Undo
                </button>
                <span className="text-zinc-600">•</span>
                <button
                  onClick={handleRestoreAllScenes}
                  className="hover:text-white"
                >
                  Restore
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Master Workspace: Split Viewer & Feedback Panel */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-6 items-stretch">
            
            {/* Center: 9:16 Scene Mockup Viewer with Annotation Overlay */}
            <SceneViewer
              scene={currentScene}
              project={project}
              annotations={currentFeedback.annotations || []}
              onAnnotationsChange={(newAnnotations: VisualAnnotation[]) => {
                handleUpdateFeedback({
                  ...currentFeedback,
                  annotations: newAnnotations,
                  status:
                    newAnnotations.length > 0 && currentFeedback.status === "pending"
                      ? "needs_edits"
                      : currentFeedback.status,
                });
              }}
              onPrev={() => setCurrentSceneIndex((prev) => Math.max(0, prev - 1))}
              onNext={() => setCurrentSceneIndex((prev) => Math.min(activeScenes.length - 1, prev + 1))}
              hasPrev={currentSceneIndex > 0}
              hasNext={currentSceneIndex < activeScenes.length - 1}
            />

            {/* Right: Feedback, Voice Directives & Circled Pinpoints Panel */}
            <FeedbackPanel
              projectId={project.id}
              projectStage={currentStage}
              scene={currentScene}
              feedback={currentFeedback}
              onUpdateFeedback={handleUpdateFeedback}
            />
          </div>
        </div>
      </div>

      {/* CapCut Desktop Compiler Modal */}
      <CapCutExportModal
        isOpen={isCapCutModalOpen}
        onClose={() => setIsCapCutModalOpen(false)}
        project={project}
      />

      {/* Sync Matrix Modal */}
      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        project={project}
        feedbacks={feedbacks}
      />
      {/* Credit Saver Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#14171E] border border-[#D4FF00]/40 text-white shadow-[0_10px_35px_rgba(0,0,0,0.8)] text-xs animate-in fade-in slide-in-from-bottom-4">
          <Sparkles className="w-4 h-4 text-[#D4FF00]" />
          <span>{toastMessage}</span>
          {deletedScenes.length > 0 && (
            <button
              onClick={handleRestoreLastDeleted}
              className="px-2 py-0.5 rounded-md bg-[#D4FF00] text-black font-bold text-[11px] hover:bg-white"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
