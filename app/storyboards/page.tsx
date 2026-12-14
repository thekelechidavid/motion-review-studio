"use client";

import React, { useMemo } from "react";
import ProjectsGallery from "@/components/ProjectsGallery";
import { INITIAL_PROJECTS } from "@/lib/projects-data";

export default function StoryboardsPage() {
  const storyboards = useMemo(
    () => INITIAL_PROJECTS.filter((p) => p.type === "storyboard"),
    []
  );

  return (
    <ProjectsGallery
      title="Storyboards"
      unitLabel="storyboards"
      projects={storyboards}
      emptyMessage="No storyboards match your current filter."
    />
  );
}
