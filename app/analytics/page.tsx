"use client";

import React, { useMemo } from "react";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import { PROJECT_STAGES, useProjectStages } from "@/lib/project-stages";
import { useProjectTasks } from "@/lib/project-tasks";

export default function AnalyticsPage() {
  const { getStage } = useProjectStages();
  const { tasks } = useProjectTasks();

  const stats = useMemo(() => {
    const activeProjects = INITIAL_PROJECTS.filter((p) => getStage(p) !== "archived");
    const completedProjects = INITIAL_PROJECTS.filter((p) => getStage(p) === "completed");
    const totalScenes = INITIAL_PROJECTS.reduce((acc, p) => acc + p.scenesCount, 0);
    const openTasks = tasks.filter((t) => t.status !== "done").length;

    const byStage = PROJECT_STAGES.map((stage) => ({
      ...stage,
      count: INITIAL_PROJECTS.filter((p) => getStage(p) === stage.id).length,
    }));

    const clientMap: Record<string, { total: number; scenes: number }> = {};
    INITIAL_PROJECTS.forEach((p) => {
      if (!clientMap[p.client]) clientMap[p.client] = { total: 0, scenes: 0 };
      clientMap[p.client].total += 1;
      clientMap[p.client].scenes += p.scenesCount;
    });

    return {
      activeCount: activeProjects.length,
      completedCount: completedProjects.length,
      totalScenes,
      openTasks,
      byStage,
      clients: Object.entries(clientMap),
    };
  }, [getStage, tasks]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="pb-5 border-b border-white/[0.07]">
        <h1 className="text-2xl font-bold text-white tracking-tight">Analytics</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Live production pipeline metrics across projects, scenes, and tasks
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Active Projects</span>
          <span className="text-3xl font-bold text-white mt-1 block">{stats.activeCount}</span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Total Scenes</span>
          <span className="text-3xl font-bold text-[#D4FF00] mt-1 block">{stats.totalScenes}</span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Completed Suites</span>
          <span className="text-3xl font-bold text-emerald-400 mt-1 block">{stats.completedCount}</span>
        </div>
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5">
          <span className="text-[11px] font-medium text-zinc-400 block">Open Tasks</span>
          <span className="text-3xl font-bold text-amber-400 mt-1 block">{stats.openTasks}</span>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline by Stage */}
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-white">Projects by Workflow Stage</h2>
          <div className="space-y-3">
            {stats.byStage.map((s) => {
              const pct = Math.round((s.count / Math.max(1, INITIAL_PROJECTS.length)) * 100);
              return (
                <div key={s.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-zinc-300">
                      <span className={`w-2 h-2 rounded-full ${s.dotClass}`} />
                      {s.label}
                    </span>
                    <span className="font-mono text-zinc-400">{s.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#14171E] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white/30"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Breakdown by Client */}
        <div className="bg-[#0F1115] border border-white/[0.07] rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-white">Volume by Client</h2>
          <div className="divide-y divide-white/[0.06]">
            {stats.clients.map(([client, info]) => (
              <div key={client} className="py-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">{client}</span>
                <div className="flex items-center gap-4 text-zinc-400">
                  <span>{info.total} suites</span>
                  <span className="font-mono text-[#D4FF00]">{info.scenes} scenes</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
