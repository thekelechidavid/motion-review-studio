"use client";

import React from "react";
import ProjectsGallery from "@/components/ProjectsGallery";
import { INITIAL_PROJECTS } from "@/lib/projects-data";

export default function DashboardPage() {
  return (
    <ProjectsGallery
      title="Projects"
      unitLabel="suites"
      projects={INITIAL_PROJECTS}
      emptyMessage="No projects match your current filter."
    />
  );
}
