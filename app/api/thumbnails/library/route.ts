import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const SKILLS_DIR = "C:\\Users\\Windows\\.gemini\\config\\skills";
const RULES_DIR = "C:\\Users\\Windows\\Documents\\Dave's-Agent-OS\\02 - Agents\\03 - Rules";

const CLIENT_BRAND_PRESETS = [
  {
    id: "dr-kaka",
    clientName: "Dr Kaka (@DrKakaMD)",
    tagline: "Warm Clinic Trust · Anti-Jargon · Medical Authority",
    primaryFont: "Poppins ExtraBold",
    secondaryFont: "Playfair Display Italic",
    typographyRules:
      "Title Case (First-Letter Caps ONLY — strictly NO ALL CAPS). High-trust clinic contrast. Pair bold Poppins anchor words with warm Playfair Display Italic emphasis. Keep bottom 20% breathable. Never use clinical jargon like 'agonist'.",
    palette: [
      { name: "Warm Clinic Cream", hex: "#F6F4EB" },
      { name: "Brand Deep Green", hex: "#155E47" },
      { name: "Brand Accent Orange", hex: "#FF7B25" },
      { name: "Brand Pure White", hex: "#FFFFFF" },
    ],
    defaultSkillIds: [
      "skill:dr-kaka-voice",
      "skill:dr-kaka-medical-animations-horizontal",
      "skill:Dr-kaka-capcut-captions-2",
    ],
    defaultCharacterIds: ["dr_kaka_studio_glp1.jpg"],
  },
  {
    id: "growithkeda",
    clientName: "Growithkeda",
    tagline: "Dark Obsidian · Electric Lime · High-Contrast Editorial",
    primaryFont: "Poppins ExtraBold",
    secondaryFont: "Inter SemiBold",
    typographyRules:
      "Dark moody editorial contrast (#1B161A background, #BFD244 electric lime highlights, crisp pure white headlines). Bold geometric hierarchy with clean negative space.",
    palette: [
      { name: "Obsidian Dark", hex: "#1B161A" },
      { name: "Electric Lime", hex: "#BFD244" },
      { name: "Panel Slate", hex: "#27222A" },
      { name: "Pure White", hex: "#FFFFFF" },
    ],
    defaultSkillIds: ["skill:Growithkeda-videos-1", "skill:tenbo-style-visuals-horizontal"],
    defaultCharacterIds: [],
  },
  {
    id: "fitreps",
    clientName: "Fitreps (fitreps.io)",
    tagline: "Athletic Precision · Clean SaaS Fitness",
    primaryFont: "Inter ExtraBold",
    secondaryFont: "Poppins SemiBold",
    typographyRules:
      "High-contrast athletic editorial typography, crisp 3D/studio lighting, sharp focal product or physique hierarchy.",
    palette: [
      { name: "Carbon Black", hex: "#0B0D10" },
      { name: "Volt Accent", hex: "#D4FF00" },
      { name: "Pure White", hex: "#FFFFFF" },
    ],
    defaultSkillIds: ["skill:fitreps-visual-identity"],
    defaultCharacterIds: [],
  },
  {
    id: "custom",
    clientName: "Custom Client",
    tagline: "Upload your own fonts, AI skills, and color tokens",
    primaryFont: "Poppins ExtraBold",
    secondaryFont: "Playfair Display Italic",
    typographyRules: "Clean, high-contrast YouTube thumbnail hierarchy (2-5 punchy words).",
    palette: [
      { name: "Primary", hex: "#FFFFFF" },
      { name: "Accent", hex: "#FF7B25" },
      { name: "Background", hex: "#111318" },
    ],
    defaultSkillIds: [],
    defaultCharacterIds: [],
  },
];

function scanLocalSkills() {
  const items: { id: string; name: string; kind: "skill" | "rule"; path: string; summary: string }[] = [];

  if (fs.existsSync(SKILLS_DIR)) {
    for (const dir of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      const skillFile = path.join(SKILLS_DIR, dir.name, "SKILL.md");
      if (fs.existsSync(skillFile)) {
        const raw = fs.readFileSync(skillFile, "utf-8").slice(0, 600);
        const descMatch = raw.match(/description:\s*(.+)/i);
        items.push({
          id: `skill:${dir.name}`,
          name: dir.name,
          kind: "skill",
          path: skillFile,
          summary: descMatch ? descMatch[1].trim() : "Local AI skill specification",
        });
      }
    }
  }

  if (fs.existsSync(RULES_DIR)) {
    for (const file of fs.readdirSync(RULES_DIR, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith(".md")) continue;
      const full = path.join(RULES_DIR, file.name);
      items.push({
        id: `rule:${file.name}`,
        name: file.name.replace(/\.md$/i, ""),
        kind: "rule",
        path: full,
        summary: "Client production rulebook",
      });
    }
  }

  return items;
}

function scanCharacters(publicDir: string) {
  const charDir = path.join(publicDir, "thumbnails", "characters");
  if (!fs.existsSync(charDir)) return [];
  return fs
    .readdirSync(charDir)
    .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map((f) => ({
      id: f,
      label: f.replace(/\.[^.]+$/, "").replace(/_/g, " "),
      src: `/thumbnails/characters/${f}`,
    }));
}

function readHistory(publicDir: string) {
  const histPath = path.join(publicDir, "generated-thumbnails", "history.json");
  if (!fs.existsSync(histPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(histPath, "utf-8"));
  } catch {
    return [];
  }
}

function readReferenceCatalog(publicDir: string) {
  const catPath = path.join(publicDir, "thumbnails", "inspo", "catalog.json");
  if (!fs.existsSync(catPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(catPath, "utf-8"));
    return Array.isArray(parsed?.groups) ? parsed.groups : [];
  } catch {
    return [];
  }
}

const OBSIDIAN_CANVAS_FILE =
  "C:\\Users\\Windows\\Documents\\Dave's-Agent-OS\\05 - Canvases\\Dr Kaka Thumbnails\\01-Dr-Kaka-Reference-Thumbnails.canvas";

export async function GET() {
  const publicDir = path.join(process.cwd(), "public");
  return NextResponse.json({
    skills: scanLocalSkills(),
    characters: scanCharacters(publicDir),
    brandPresets: CLIENT_BRAND_PRESETS,
    sessions: readHistory(publicDir),
    referenceGroups: readReferenceCatalog(publicDir),
    obsidianCanvasPath: fs.existsSync(OBSIDIAN_CANVAS_FILE) ? OBSIDIAN_CANVAS_FILE : null,
  });
}
