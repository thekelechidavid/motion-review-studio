"use client";

import React, { useState, useEffect } from "react";
import { Scene, SceneFeedback, FeedbackTagId, ReviewStatus, VisualAnnotation, ProjectStage } from "@/lib/types";
import { FEEDBACK_TAGS } from "@/lib/projects-data";
import { useProjectTasks } from "@/lib/project-tasks";
import VoiceRecorder from "./VoiceRecorder";
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Tag,
  MessageSquare,
  Trash2,
  Target,
  Film,
  Download,
  Info,
  CheckSquare,
  Plus,
  Circle,
} from "lucide-react";

interface FeedbackPanelProps {
  projectId: string;
  projectStage: ProjectStage;
  scene: Scene;
  feedback: SceneFeedback;
  onUpdateFeedback: (updated: SceneFeedback) => void;
  onActivateAnnotate?: () => void;
}

export default function FeedbackPanel({
  projectId,
  projectStage,
  scene,
  feedback,
  onUpdateFeedback,
}: FeedbackPanelProps) {
  const [activeTab, setActiveTab] = useState<"review" | "tasks" | "details">("review");
  const { getProjectTasks, addTask, cycleTaskStatus, deleteTask } = useProjectTasks();
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const projectTasks = getProjectTasks(projectId);
  const openTasksCount = projectTasks.filter((t) => t.status !== "done").length;
  const [textNotes, setTextNotes] = useState(feedback.textNotes || "");
  const [status, setStatus] = useState<ReviewStatus>(feedback.status || "pending");
  const [tags, setTags] = useState<FeedbackTagId[]>(feedback.tags || []);
  const [annotations, setAnnotations] = useState<VisualAnnotation[]>(feedback.annotations || []);
  const [lastSaved, setLastSaved] = useState<string>("Synced");

  useEffect(() => {
    setTextNotes(feedback.textNotes || "");
    setStatus(feedback.status || "pending");
    setTags(feedback.tags || []);
    setAnnotations(feedback.annotations || []);
  }, [scene.id, feedback]);

  const saveChange = (
    newNotes: string,
    newStatus: ReviewStatus,
    newTags: FeedbackTagId[],
    newAnnotations?: VisualAnnotation[],
    voiceTrans?: string
  ) => {
    const updated: SceneFeedback = {
      sceneId: scene.id,
      status: newStatus,
      textNotes: newNotes,
      voiceTranscript: voiceTrans !== undefined ? voiceTrans : feedback.voiceTranscript,
      hasAudio: feedback.hasAudio || !!voiceTrans,
      tags: newTags,
      annotations: newAnnotations !== undefined ? newAnnotations : annotations,
      updatedAt: new Date().toLocaleTimeString(),
    };
    onUpdateFeedback(updated);
    setLastSaved("Saved");
  };

  const handleStatusChange = (newStatus: ReviewStatus) => {
    setStatus(newStatus);
    saveChange(textNotes, newStatus, tags, annotations);
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setTextNotes(val);
    saveChange(val, status, tags, annotations);
  };

  const handleTagToggle = (tagId: FeedbackTagId) => {
    const newTags = tags.includes(tagId)
      ? tags.filter((t) => t !== tagId)
      : [...tags, tagId];
    setTags(newTags);
    saveChange(textNotes, status, newTags, annotations);
  };

  const handleVoiceTranscript = (transcript: string) => {
    const combined = textNotes.trim()
      ? `${textNotes}\n\n[Voice Note]: ${transcript}`
      : `[Voice Note]: ${transcript}`;
    setTextNotes(combined);
    setStatus("needs_edits");
    saveChange(combined, "needs_edits", tags, annotations, transcript);
  };

  const handleAnnotationNoteChange = (annId: string, label: string) => {
    const updatedAnns = annotations.map((ann) =>
      ann.id === annId ? { ...ann, label } : ann
    );
    setAnnotations(updatedAnns);
    saveChange(textNotes, status, tags, updatedAnns);
  };

  const handleDeleteAnnotation = (annId: string) => {
    const updatedAnns = annotations.filter((ann) => ann.id !== annId);
    setAnnotations(updatedAnns);
    saveChange(textNotes, status, tags, updatedAnns);
  };

  return (
    <div className="w-full lg:w-[400px] bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 flex flex-col gap-4 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-white truncate">{scene.title}</h3>
          <p className="text-[11px] text-zinc-500">Scene {scene.id} • {lastSaved}</p>
        </div>
      </div>

      {/* Segmented Approval Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#14171E] border border-white/[0.06]">
        <button
          onClick={() => handleStatusChange("approved")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
            status === "approved"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
              : "text-zinc-400 hover:text-zinc-200 border border-transparent"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Approved</span>
        </button>

        <button
          onClick={() => handleStatusChange("needs_edits")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
            status === "needs_edits"
              ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
              : "text-zinc-400 hover:text-zinc-200 border border-transparent"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Edits</span>
        </button>

        <button
          onClick={() => handleStatusChange("pending")}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
            status === "pending"
              ? "bg-white/[0.08] text-zinc-200 border border-white/10"
              : "text-zinc-500 hover:text-zinc-300 border border-transparent"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pending</span>
        </button>
      </div>

      {/* Inspector Tabs */}
      <div className="flex items-center gap-4 border-b border-white/[0.06] text-xs">
        <button
          onClick={() => setActiveTab("review")}
          className={`pb-2 font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "review"
              ? "border-[#D4FF00] text-white"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Review</span>
          {annotations.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#EF4444] text-[10px] text-white">
              {annotations.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("tasks")}
          className={`pb-2 font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "tasks"
              ? "border-[#D4FF00] text-white"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          <span>Tasks</span>
          {openTasksCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-white/[0.1] text-[10px] text-white">
              {openTasksCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("details")}
          className={`pb-2 font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "details"
              ? "border-[#D4FF00] text-white"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Info className="w-3.5 h-3.5" />
          <span>Scene & Export</span>
        </button>
      </div>

      {activeTab === "review" ? (
        <div className="flex flex-col gap-4">
          {/* Circled Pinpoints (only expanded when pins exist) */}
          {annotations.length > 0 ? (
            <div className="p-3 rounded-xl bg-[#14171E] border border-white/[0.06]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[#EF4444]" />
                  <span>Pinpoints ({annotations.length})</span>
                </span>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {annotations.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-2 rounded-lg bg-black/30 border border-white/[0.06] flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                          style={{ backgroundColor: ann.color }}
                        >
                          {ann.number}
                        </span>
                        <span className="text-[11px] font-medium text-zinc-300">
                          {ann.regionDescription}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteAnnotation(ann.id)}
                        className="text-zinc-500 hover:text-red-400 transition-colors"
                        title="Remove pinpoint"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ann.label || ""}
                      onChange={(e) => handleAnnotationNoteChange(ann.id, e.target.value)}
                      placeholder="Note for this area..."
                      className="w-full bg-[#1A1E27] text-zinc-200 placeholder-zinc-500 text-xs rounded-md px-2.5 py-1 border border-white/5 focus:border-[#EF4444] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              <span>Use <strong className="text-zinc-400">Annotate</strong> on the preview to circle specific elements.</span>
            </p>
          )}

          {/* Voice Recorder */}
          <VoiceRecorder
            onTranscriptReady={handleVoiceTranscript}
            existingAudioUrl={feedback.hasAudio ? "captured" : null}
            onClearAudio={() => {
              const updated = { ...feedback, hasAudio: false, voiceTranscript: "" };
              onUpdateFeedback(updated);
            }}
          />

          {/* Notes Textarea */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-400 block mb-1.5">
              Director Notes
            </label>
            <textarea
              value={textNotes}
              onChange={handleNotesChange}
              placeholder="Write revision notes or use voice above..."
              rows={4}
              className="w-full bg-[#14171E] text-zinc-200 placeholder-zinc-600 text-xs rounded-xl p-3 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* Quick Issue Tags */}
          <div>
            <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1.5 mb-2">
              <Tag className="w-3 h-3 text-zinc-500" />
              <span>Quick Tags</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FEEDBACK_TAGS.map((tag) => {
                const isSelected = tags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    onClick={() => handleTagToggle(tag.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                      isSelected
                        ? "bg-[#D4FF00]/15 text-[#D4FF00] border-[#D4FF00]/40"
                        : "bg-[#14171E] text-zinc-400 border-white/[0.05] hover:text-zinc-200"
                    }`}
                  >
                    <span>{tag.emoji}</span>
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : activeTab === "tasks" ? (
        <div className="flex flex-col gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskTitle.trim()) return;
              addTask({
                title: newTaskTitle,
                projectId,
                stage: projectStage === "archived" ? "completed" : projectStage,
                sceneId: scene.id,
              });
              setNewTaskTitle("");
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={`Add task for Scene ${scene.id}...`}
              className="flex-1 bg-[#14171E] text-zinc-200 placeholder-zinc-500 text-xs rounded-xl px-3 py-2 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newTaskTitle.trim()}
              className="p-2 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] disabled:opacity-40 text-black transition-colors"
              title="Add task"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {projectTasks.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">
              No tasks for this project yet.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
              {projectTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-2.5 rounded-xl bg-[#14171E] border border-white/[0.06] flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      onClick={() => cycleTaskStatus(task.id)}
                      className="mt-0.5 shrink-0 text-zinc-400 hover:text-white"
                      title="Cycle status"
                    >
                      {task.status === "done" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : task.status === "in_progress" ? (
                        <Clock className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-500" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`text-xs leading-snug ${
                          task.status === "done"
                            ? "text-zinc-500 line-through"
                            : "text-zinc-200"
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.sceneId && (
                        <span className="text-[10px] text-zinc-500">Scene {task.sceneId}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-zinc-600 hover:text-rose-400 p-0.5 shrink-0"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Scene Context */}
          <div className="p-3.5 rounded-xl bg-[#14171E] border border-white/[0.06] space-y-2.5 text-xs">
            {scene.spokenAnchor && (
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-500 block mb-0.5">
                  Spoken Anchor
                </span>
                <p className="text-zinc-300 italic leading-relaxed">“{scene.spokenAnchor}”</p>
              </div>
            )}
            <div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-500 block mb-0.5">
                Visual Anchor
              </span>
              <p className="text-zinc-400 leading-relaxed">{scene.visualAnchor}</p>
            </div>
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
              <span className="text-zinc-500">Typography Standard</span>
              <span className="text-[#D4FF00] font-medium">Title Case Only</span>
            </div>
          </div>

          {/* Export / Download Actions */}
          {scene.videoUrl && (
            <div className="flex flex-col gap-2">
              <a
                href={scene.videoUrl}
                download={`Scene_${scene.id}_Portrait.mp4`}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#155E47] hover:bg-[#197055] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Scene {scene.id} MP4</span>
              </a>
              <a
                href="/videos/isglp1safe/Safe_Master_Full_Portrait.mp4"
                download="Safe_Master_Full_Portrait.mp4"
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#14171E] hover:bg-[#1E232E] text-zinc-300 hover:text-white text-xs font-medium border border-white/[0.06] transition-colors"
              >
                <Film className="w-3.5 h-3.5 text-zinc-400" />
                <span>Download Master MP4</span>
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
