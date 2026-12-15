"use client";

export type CanvasElementType = "image" | "text" | "color";

export interface CanvasElement {
  id: string;
  type: CanvasElementType;
  x: number;
  y: number;
  width: number;
  content: string;
  label?: string;
}

export interface MoodboardItem {
  id: string;
  title: string;
  client: string;
  imageUrl: string;
  colors: string[];
  tags: string[];
  notes: string;
  createdAt: string;
  elements?: CanvasElement[];
}

export const MOODBOARDS_STORAGE_KEY = "motion_studio_moodboards_v1";

export const DEFAULT_MOODBOARDS: MoodboardItem[] = [
  {
    id: "mb_drkaka_clinic",
    title: "Dr Kaka — Warm Clinic Editorial",
    client: "Dr Kaka",
    imageUrl: "/out/glp1lifestyle/scene_01.jpg",
    colors: ["#F6F4EB", "#155E47", "#FF7B25", "#FFFFFF"],
    tags: ["Editorial", "Anatomical", "Title Case"],
    notes:
      "Warm cream canvas, deep forest green headlines, terracotta/orange highlights. Zero UI boxes.",
    createdAt: "2026-12-01",
    elements: [
      {
        id: "el_kaka_1",
        type: "image",
        x: 60,
        y: 60,
        width: 280,
        content: "/out/glp1lifestyle/scene_01.jpg",
        label: "Brand Reference Frame",
      },
      {
        id: "el_kaka_2",
        type: "text",
        x: 380,
        y: 60,
        width: 300,
        content:
          "Warm Clinic Cream (#F6F4EB), Deep Forest Green (#155E47), Accent Orange (#FF7B25).\n\nTitle Case only. Poppins Bold + Playfair Display Italic.",
        label: "Brand Direction",
      },
    ],
  },
  {
    id: "mb_growithkeda_obsidian",
    title: "Growithkeda — Obsidian & Electric Lime",
    client: "Growithkeda",
    imageUrl: "/videos/growithkeda/openai-downsizes/scene_01_hook.jpg",
    colors: ["#090A0C", "#1B161A", "#BFD244", "#FFFFFF"],
    tags: ["High Contrast", "Kinetic Type", "Dark Mode"],
    notes: "Dark obsidian surfaces with sharp lime accents and crisp kinetic typography.",
    createdAt: "2026-12-01",
    elements: [
      {
        id: "el_gk_1",
        type: "image",
        x: 60,
        y: 60,
        width: 280,
        content: "/videos/growithkeda/openai-downsizes/scene_01_hook.jpg",
        label: "Kinetic Hook Reference",
      },
      {
        id: "el_gk_2",
        type: "text",
        x: 380,
        y: 60,
        width: 300,
        content:
          "Obsidian Dark (#1B161A), Electric Lime (#BFD244), Pure White (#FFFFFF).\n\nSharp geometric hierarchy and high-contrast motion.",
        label: "Brand Direction",
      },
    ],
  },
];

export function loadMoodboards(): MoodboardItem[] {
  if (typeof window === "undefined") return DEFAULT_MOODBOARDS;
  try {
    const raw = localStorage.getItem(MOODBOARDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_MOODBOARDS;
}

export function saveMoodboards(items: MoodboardItem[]) {
  try {
    localStorage.setItem(MOODBOARDS_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}
