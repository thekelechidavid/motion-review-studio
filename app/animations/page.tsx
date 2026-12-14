"use client";

import React, { useMemo } from "react";
import ProjectsGallery from "@/components/ProjectsGallery";
import { INITIAL_PROJECTS } from "@/lib/projects-data";

export default function AnimationsPage() {
  const animations = useMemo(
    () =>
      INITIAL_PROJECTS.filter(
        (p) => p.type === "rendered_video" || p.scenes.some((s) => Boolean(s.videoUrl))
      ),
    []
  );

  return (
    <ProjectsGallery
      title="Animations"
      unitLabel="animation suites"
      projects={animations}
      emptyMessage="No animations match your current filter."
    />
  );
}
