"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import { ProjectStage, TaskPriority, TaskStatus } from "@/lib/types";
import { PROJECT_STAGES, getStageMeta, useProjectStages } from "@/lib/project-stages";
import { useProjectTasks } from "@/lib/project-tasks";
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  Trash2,
  ArrowUpRight,
  LayoutList,
  Columns3,
} from "lucide-react";

const STATUS_TABS: { id: "open" | "all" | TaskStatus; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "done", label: "Done" },
  { id: "all", label: "All" },
];

const PRIORITY_STYLES: Record<TaskPriority, { label: string; cls: string }> = {
  high: { label: "High", cls: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  medium: { label: "Med", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  low: { label: "Low", cls: "bg-zinc-800 text-zinc-400 border-white/10" },
};

export default function TasksPage() {
  const { tasks, addTask, cycleTaskStatus, updateTask, deleteTask } = useProjectTasks();
  const { getStage } = useProjectStages();

  // New Task Form
  const [newTitle, setNewTitle] = useState("");
  const [newProjectId, setNewProjectId] = useState(INITIAL_PROJECTS[0]?.id || "");
  const [newStage, setNewStage] = useState<ProjectStage>("animations");
  const [newPriority, setNewPriority] = useState<TaskPriority>("medium");

  // Filters & View Mode
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"open" | "all" | TaskStatus>("open");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<"all" | ProjectStage>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const projectMap = useMemo(() => {
    const map: Record<string, (typeof INITIAL_PROJECTS)[number]> = {};
    INITIAL_PROJECTS.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, []);

  const handleProjectChange = (pid: string) => {
    setNewProjectId(pid);
    const proj = projectMap[pid];
    if (proj) {
      const st = getStage(proj);
      setNewStage(st === "archived" ? "completed" : st);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newProjectId) return;
    addTask({
      title: newTitle,
      projectId: newProjectId,
      stage: newStage,
      priority: newPriority,
    });
    setNewTitle("");
  };

  const openCount = tasks.filter((t) => t.status !== "done").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  const filteredTasks = tasks.filter((t) => {
    const matchesStatus =
      viewMode === "kanban"
        ? true
        : statusFilter === "all"
        ? true
        : statusFilter === "open"
        ? t.status !== "done"
        : t.status === statusFilter;
    const matchesProject = projectFilter === "all" || t.projectId === projectFilter;
    const matchesStage = stageFilter === "all" || t.stage === stageFilter;
    const projTitle = projectMap[t.projectId]?.title || "";
    const matchesQuery =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      projTitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesProject && matchesStage && matchesQuery;
  });

  const KANBAN_COLUMNS: { id: TaskStatus; label: string; dotClass: string }[] = [
    { id: "todo", label: "To Do", dotClass: "bg-zinc-400" },
    { id: "in_progress", label: "In Progress", dotClass: "bg-amber-400" },
    { id: "done", label: "Done", dotClass: "bg-emerald-400" },
  ];

  const activeStages = PROJECT_STAGES.filter((s) => s.id !== "archived");

  return (
    <div className="min-h-screen bg-[#090A0C] flex flex-col justify-between">
      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Tasks</h1>
              <p className="text-xs text-zinc-400 mt-1">
                {openCount} open • {doneCount} completed
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full bg-[#111318] text-zinc-200 placeholder-zinc-500 text-xs rounded-xl pl-8 pr-3 py-2 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Quick Add Task Bar */}
          <form
            onSubmit={handleCreate}
            className="p-3 rounded-2xl bg-[#0F1115] border border-white/[0.07] flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add a creative task (e.g. 'Tighten Scene 04 audio cut')..."
              className="flex-1 bg-[#14171E] text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2.5 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={newProjectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                aria-label="Task project"
                className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06] focus:outline-none max-w-[200px]"
              >
                {INITIAL_PROJECTS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#111318]">
                    {p.title}
                  </option>
                ))}
              </select>

              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as ProjectStage)}
                aria-label="Task stage"
                className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06] focus:outline-none"
              >
                {activeStages.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#111318]">
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                aria-label="Task priority"
                className="bg-[#14171E] text-zinc-200 text-xs rounded-xl px-3 py-2.5 border border-white/[0.06] focus:outline-none"
              >
                <option value="high" className="bg-[#111318]">High Priority</option>
                <option value="medium" className="bg-[#111318]">Medium</option>
                <option value="low" className="bg-[#111318]">Low</option>
              </select>

              <button
                type="submit"
                disabled={!newTitle.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4FF00] hover:bg-[#c4ec00] disabled:opacity-40 text-black font-bold text-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>
          </form>

          {/* Filter Strip & Layout Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {/* List vs Kanban Switcher */}
              <div className="flex items-center gap-0.5 p-1 bg-[#111318] rounded-xl border border-white/[0.06]">
                <button
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    viewMode === "list"
                      ? "bg-white/[0.1] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <LayoutList className="w-3.5 h-3.5" />
                  <span>List</span>
                </button>
                <button
                  onClick={() => setViewMode("kanban")}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    viewMode === "kanban"
                      ? "bg-white/[0.1] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Columns3 className="w-3.5 h-3.5" />
                  <span>Kanban</span>
                </button>
              </div>

              {viewMode === "list" && (
                <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/[0.06] w-fit overflow-x-auto">
                  {STATUS_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                        statusFilter === tab.id
                          ? "bg-white/[0.1] text-white"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by project"
                className="bg-[#111318] text-zinc-300 text-xs rounded-xl px-3 py-1.5 border border-white/[0.06] focus:outline-none max-w-[200px]"
              >
                <option value="all" className="bg-[#111318]">All Projects</option>
                {INITIAL_PROJECTS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#111318]">
                    {p.title}
                  </option>
                ))}
              </select>

              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as "all" | ProjectStage)}
                aria-label="Filter by stage"
                className="bg-[#111318] text-zinc-300 text-xs rounded-xl px-3 py-1.5 border border-white/[0.06] focus:outline-none"
              >
                <option value="all" className="bg-[#111318]">All Stages</option>
                {activeStages.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#111318]">
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tasks View: Kanban Board or List */}
          {viewMode === "kanban" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              {KANBAN_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.id);
                return (
                  <div
                    key={col.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedTaskId) {
                        updateTask(draggedTaskId, { status: col.id });
                        setDraggedTaskId(null);
                      }
                    }}
                    className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-3.5 space-y-3 min-h-[340px]"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between px-1 pb-2 border-b border-white/[0.06]">
                      <span className="flex items-center gap-2 text-xs font-semibold text-white">
                        <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                        {col.label}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500">
                        {colTasks.length}
                      </span>
                    </div>

                    {/* Cards */}
                    <div className="space-y-2.5">
                      {colTasks.length === 0 ? (
                        <div className="py-10 text-center text-[11px] text-zinc-600 border border-dashed border-white/[0.06] rounded-xl">
                          Drop tasks here
                        </div>
                      ) : (
                        colTasks.map((task) => {
                          const proj = projectMap[task.projectId];
                          const stageMeta = getStageMeta(task.stage);
                          const prio = PRIORITY_STYLES[task.priority];

                          return (
                            <div
                              key={task.id}
                              draggable
                              onDragStart={() => setDraggedTaskId(task.id)}
                              onDragEnd={() => setDraggedTaskId(null)}
                              className="group p-3.5 rounded-xl bg-[#14171E] border border-white/[0.06] hover:border-white/20 space-y-2.5 cursor-grab active:cursor-grabbing transition-colors"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 min-w-0">
                                  <button
                                    onClick={() => cycleTaskStatus(task.id)}
                                    title="Cycle status"
                                    className="mt-0.5 shrink-0 text-zinc-400 hover:text-white"
                                  >
                                    {task.status === "done" ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                    ) : task.status === "in_progress" ? (
                                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                                    ) : (
                                      <Circle className="w-3.5 h-3.5 text-zinc-500" />
                                    )}
                                  </button>
                                  <p
                                    className={`text-xs font-medium leading-snug ${
                                      task.status === "done"
                                        ? "text-zinc-500 line-through"
                                        : "text-zinc-100"
                                    }`}
                                  >
                                    {task.title}
                                  </p>
                                </div>

                                <button
                                  onClick={() => deleteTask(task.id)}
                                  className="text-zinc-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                  title="Delete task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-1 text-[10px]">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {proj && (
                                    <Link
                                      href={`/project/${proj.id}`}
                                      className="text-zinc-400 hover:text-[#D4FF00] truncate max-w-[140px]"
                                    >
                                      {proj.title}
                                    </Link>
                                  )}
                                  <span className={`shrink-0 ${stageMeta.textClass}`}>
                                    • {stageMeta.label}
                                  </span>
                                </div>

                                <span
                                  className={`font-semibold px-1.5 py-0.5 rounded border shrink-0 ${prio.cls}`}
                                >
                                  {prio.label}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="py-16 text-center rounded-2xl bg-[#0F1115] border border-white/[0.06] text-xs text-zinc-500">
              {tasks.length === 0
                ? "No tasks yet. Add your first production task above or from any project review page."
                : "No tasks match your current filters."}
            </div>
          ) : (
            <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl divide-y divide-white/[0.06] overflow-hidden">
              {filteredTasks.map((task) => {
                const proj = projectMap[task.projectId];
                const stageMeta = getStageMeta(task.stage);
                const prio = PRIORITY_STYLES[task.priority];

                return (
                  <div
                    key={task.id}
                    className="group px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      {/* Status Toggle Button */}
                      <button
                        onClick={() => cycleTaskStatus(task.id)}
                        title="Click to cycle status (To Do → In Progress → Done)"
                        className="mt-0.5 sm:mt-0 shrink-0 text-zinc-400 hover:text-white transition-colors"
                      >
                        {task.status === "done" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : task.status === "in_progress" ? (
                          <Clock className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-zinc-500 hover:text-[#D4FF00]" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium leading-snug ${
                            task.status === "done"
                              ? "text-zinc-500 line-through"
                              : "text-zinc-100"
                          }`}
                        >
                          {task.title}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-zinc-500">
                          {proj && (
                            <Link
                              href={`/project/${proj.id}`}
                              className="inline-flex items-center gap-1 text-zinc-300 hover:text-[#D4FF00] transition-colors"
                            >
                              <span>{proj.title}</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          )}
                          <span>•</span>
                          <span className={`inline-flex items-center gap-1 ${stageMeta.textClass}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${stageMeta.dotClass}`} />
                            {stageMeta.label}
                          </span>
                          {task.sceneId && (
                            <>
                              <span>•</span>
                              <span className="text-zinc-400">Scene {task.sceneId}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Controls */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          updateTask(task.id, { status: e.target.value as TaskStatus })
                        }
                        aria-label="Task status"
                        className="bg-[#14171E] text-zinc-300 text-[11px] rounded-lg px-2 py-1 border border-white/[0.06] focus:outline-none cursor-pointer"
                      >
                        <option value="todo" className="bg-[#111318]">To Do</option>
                        <option value="in_progress" className="bg-[#111318]">In Progress</option>
                        <option value="done" className="bg-[#111318]">Done</option>
                      </select>

                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${prio.cls}`}
                      >
                        {prio.label}
                      </span>

                      <button
                        onClick={() => deleteTask(task.id)}
                        title="Delete task"
                        className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <footer className="mt-12 border-t border-white/[0.06] py-5 px-4 sm:px-6 lg:px-8 text-[11px] text-zinc-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>Growithkeda Motion Studio</span>
          <span>Tasks</span>
        </div>
      </footer>
    </div>
  );
}
