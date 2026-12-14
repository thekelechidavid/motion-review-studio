"use client";

import { useState, useEffect, useCallback } from "react";
import { ProjectStage, StudioTask, TaskPriority, TaskStatus } from "@/lib/types";

const STORAGE_KEY = "motion_studio_tasks_v1";
const SYNC_EVENT = "motion_studio_tasks_updated";

export interface NewTaskInput {
  title: string;
  projectId: string;
  stage: ProjectStage;
  priority?: TaskPriority;
  sceneId?: number;
}

export function useProjectTasks() {
  const [tasks, setTasks] = useState<StudioTask[]>([]);

  useEffect(() => {
    const readFromStorage = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setTasks(JSON.parse(raw));
        }
      } catch (e) {
        console.warn("Failed reading tasks", e);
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

  const persist = useCallback((next: StudioTask[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch (e) {
      console.warn("Failed saving tasks", e);
    }
  }, []);

  const addTask = useCallback(
    (input: NewTaskInput) => {
      const trimmed = input.title.trim();
      if (!trimmed) return;
      const newTask: StudioTask = {
        id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        projectId: input.projectId,
        stage: input.stage,
        status: "todo",
        priority: input.priority || "medium",
        sceneId: input.sceneId,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => {
        const next = [newTask, ...prev];
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<StudioTask>) => {
      setTasks((prev) => {
        const next = prev.map((t) => (t.id === id ? { ...t, ...patch } : t));
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const cycleTaskStatus = useCallback(
    (id: string) => {
      const order: TaskStatus[] = ["todo", "in_progress", "done"];
      setTasks((prev) => {
        const next = prev.map((t) => {
          if (t.id !== id) return t;
          const idx = order.indexOf(t.status);
          return { ...t, status: order[(idx + 1) % order.length] };
        });
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => {
        const next = prev.filter((t) => t.id !== id);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const getProjectTasks = useCallback(
    (projectId: string) => tasks.filter((t) => t.projectId === projectId),
    [tasks]
  );

  const getOpenCount = useCallback(
    (projectId: string) =>
      tasks.filter((t) => t.projectId === projectId && t.status !== "done").length,
    [tasks]
  );

  return {
    tasks,
    addTask,
    updateTask,
    cycleTaskStatus,
    deleteTask,
    getProjectTasks,
    getOpenCount,
  };
}
