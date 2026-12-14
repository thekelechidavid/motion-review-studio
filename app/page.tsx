"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import ProjectCard from "@/components/ProjectCard";
import { INITIAL_PROJECTS } from "@/lib/projects-data";
import { Search } from "lucide-react";

const CLIENT_FILTERS = [
  { id: "all", label: "All" },
  { id: "dr kaka", label: "Dr Kaka" },
  { id: "growithkeda", label: "Growithkeda" },
  { id: "personal", label: "Personal" },
];

export default function DashboardPage() {
  const [selectedClient, setSelectedClient] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredProjects = INITIAL_PROJECTS.filter((p) => {
    const matchesClient =
      selectedClient === "all" || p.client.toLowerCase().includes(selectedClient.toLowerCase());
    const matchesQuery =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClient && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-[#090A0C] flex flex-col justify-between">
      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Compact Workspace Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.07]">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Projects</h1>
              <p className="text-xs text-zinc-400 mt-1">
                {filteredProjects.length} {filteredProjects.length === 1 ? "suite" : "suites"} available for review
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1 p-1 bg-[#111318] rounded-xl border border-white/[0.06] w-fit">
                {CLIENT_FILTERS.map((tab) => {
                  const isActive = selectedClient === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedClient(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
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

              {/* Search Input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full bg-[#111318] text-zinc-200 placeholder-zinc-500 text-xs rounded-xl pl-8 pr-3 py-2 border border-white/[0.06] focus:border-[#D4FF00]/60 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length === 0 ? (
            <div className="py-20 text-center text-sm text-zinc-500">
              No projects match your current filter.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Minimal Footer */}
      <footer className="mt-12 border-t border-white/[0.06] py-5 px-4 sm:px-6 lg:px-8 text-[11px] text-zinc-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>Growithkeda Motion Studio</span>
          <span>motionstudio.growithkeda.com</span>
        </div>
      </footer>
    </div>
  );
}
