"use client";

import React, { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import ProjectCard from "@/components/ProjectCard";
import { Project, ProjectStage } from "@/lib/types";
import { PROJECT_STAGES, useProjectStages } from "@/lib/project-stages";
import { useProjectTasks } from "@/lib/project-tasks";
import { Search, Archive } from "lucide-react";

interface ProjectsGalleryProps {
  title: string;
  unitLabel?: string;
  projects: Project[];
  emptyMessage?: string;
}

export default function ProjectsGallery({
  title,
  unitLabel = "suites",
  projects,
  emptyMessage = "No items match your current filter.",
}: ProjectsGalleryProps) {
  const [selectedClient, setSelectedClient] = useState<string>("all");
  const [selectedStage, setSelectedStage] = useState<"all_active" | ProjectStage>("all_active");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { getStage, setStage } = useProjectStages();
  const { getOpenCount } = useProjectTasks();

  const clientTabs = useMemo(() => {
    const uniqueClients = Array.from(new Set(projects.map((p) => p.client)));
    return [
      { id: "all", label: "All" },
      ...uniqueClients.map((client) => ({
        id: client.toLowerCase(),
        label: client.replace(" (Medical)", "").replace(" (Agency)", "").replace(" Projects", ""),
      })),
    ];
  }, [projects]);

  const archivedCount = useMemo(
    () => projects.filter((p) => getStage(p) === "archived").length,
    [projects, getStage]
  );

  const activeStages = PROJECT_STAGES.filter((s) => s.id !== "archived");

  const filteredProjects = projects.filter((p) => {
    const stage = getStage(p);
    const matchesStage =
      selectedStage === "all_active"
        ? stage !== "archived"
        : stage === selectedStage;
    const matchesClient =
      selectedClient === "all" || p.client.toLowerCase() === selectedClient;
    const matchesQuery =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStage && matchesClient && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-[#090A0C] flex flex-col justify-between">
      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Compact Workspace Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
              <p className="text-xs text-zinc-400 mt-1">
                {filteredProjects.length}{" "}
                {filteredProjects.length === 1 ? unitLabel.replace(/s$/, "") : unitLabel}
                {selectedStage === "archived" ? " archived" : ""}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Client Filter Tabs */}
              {clientTabs.length > 2 && (
                <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/[0.06] w-fit overflow-x-auto">
                  {clientTabs.map((tab) => {
                    const isActive = selectedClient === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setSelectedClient(tab.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                          isActive
                            ? "bg-white/[0.1] text-white shadow-sm"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Search Input */}
              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${title.toLowerCase()}...`}
                  className="w-full bg-[#111318] text-zinc-200 placeholder-zinc-500 text-xs rounded-xl pl-8 pr-3 py-2 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Workflow Stage Filter Strip & Archive Toggle */}
          <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
              <button
                onClick={() => setSelectedStage("all_active")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap border transition-colors ${
                  selectedStage === "all_active"
                    ? "bg-white/[0.09] text-white border-white/15"
                    : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200"
                }`}
              >
                All Active
              </button>

              {activeStages.map((s) => {
                const isSelected = selectedStage === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStage(s.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap border transition-colors ${
                      isSelected
                        ? "bg-white/[0.09] text-white border-white/15"
                        : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dotClass}`} />
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Archive View Toggle */}
            <button
              onClick={() =>
                setSelectedStage(selectedStage === "archived" ? "all_active" : "archived")
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-medium border transition-colors shrink-0 ${
                selectedStage === "archived"
                  ? "bg-white/[0.1] text-white border-white/20"
                  : "bg-[#111318] text-zinc-400 border-white/[0.06] hover:text-zinc-200"
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archived ({archivedCount})</span>
            </button>
          </div>

          {/* Grid */}
          {filteredProjects.length === 0 ? (
            <div className="py-20 text-center text-sm text-zinc-500">
              {selectedStage === "archived"
                ? "No archived projects yet."
                : emptyMessage}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  stage={getStage(project)}
                  openTaskCount={getOpenCount(project.id)}
                  onStageChange={(nextStage) => setStage(project.id, nextStage)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Minimal Footer */}
      <footer className="mt-12 border-t border-white/[0.06] py-5 px-4 sm:px-6 lg:px-8 text-[11px] text-zinc-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>Growithkeda Motion Studio</span>
          <span>{title}</span>
        </div>
      </footer>
    </div>
  );
}
