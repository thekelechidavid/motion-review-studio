"use client";

import { useState, useEffect, useCallback } from "react";
import { Project, ProjectStage } from "@/lib/types";

const STORAGE_KEY = "motion_project_stages_v1";
const SYNC_EVENT = "motion_project_stages_updated";

export interface StageMeta {
  id: ProjectStage;
  label: string;
  dotClass: string;
  textClass: string;
}

export const PROJECT_STAGES: StageMeta[] = [
  {
    id: "cutting",
    label: "Cutting Room",
    dotClass: "bg-amber-400",
    textClass: "text-amber-300",
  },
  {
    id: "captions",
    label: "Captions",
    dotClass: "bg-sky-400",
    textClass: "text-sky-300",
  },
  {
    id: "storyboard",
    label: "Storyboard",
    dotClass: "bg-violet-400",
    textClass: "text-violet-300",
  },
  {
    id: "animations",
    label: "Animations",
    dotClass: "bg-[#D4FF00]",
    textClass: "text-[#D4FF00]",
  },
  {
    id: "assembly",
    label: "CapCut Assembly",
    dotClass: "bg-orange-400",
    textClass: "text-orange-300",
  },
  {
    id: "completed",
    label: "Completed",
    dotClass: "bg-emerald-400",
    textClass: "text-emerald-300",
  },
  {
    id: "archived",
    label: "Archived",
    dotClass: "bg-zinc-500",
    textClass: "text-zinc-400",
  },
];

export function getStageMeta(stage: ProjectStage): StageMeta {
  return PROJECT_STAGES.find((s) => s.id === stage) || PROJECT_STAGES[0];
}

export function getDefaultStage(project: Project): ProjectStage {
  if (project.stage) return project.stage;
  if (project.status === "completed") return "completed";
  if (project.status === "ready_to_render") return "assembly";
  return project.type === "storyboard" ? "storyboard" : "animations";
}

export function useProjectStages() {
  const [stageOverrides, setStageOverrides] = useState<Record<string, ProjectStage>>({});

  useEffect(() => {
    const readFromStorage = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setStageOverrides(JSON.parse(raw));
        }
      } catch (e) {
        console.warn("Failed reading project stages", e);
      }
    };

    readFromStorage();
    window.addEventListener(SYNC_EVENT, readFromStorage);
    window.addEventListener("storage", readFromStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, readFromStorage);
      window.removeEventListener("storage", readFromStorage);
    };
  }, []);

  const getStage = useCallback(
    (project: Project): ProjectStage => {
      return stageOverrides[project.id] || getDefaultStage(project);
    },
    [stageOverrides]
  );

  const setStage = useCallback((projectId: string, nextStage: ProjectStage) => {
    setStageOverrides((prev) => {
      const updated = { ...prev, [projectId]: nextStage };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(SYNC_EVENT));
      } catch (e) {
        console.warn("Failed saving project stage", e);
      }
      return updated;
    });
  }, []);

  return { getStage, setStage };
}
