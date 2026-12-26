import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const BRIEFS_PATH = path.join(process.cwd(), "public", "plans", "thumbnail-briefs.json");
const HISTORY_PATH = path.join(process.cwd(), "public", "generated-thumbnails", "history.json");
const OBSIDIAN_BRIEF_MIRROR =
  "C:\\Users\\Windows\\Documents\\Dave's-Agent-OS\\05 - Canvases\\Dr Kaka Thumbnails\\ACTIVE_THUMBNAIL_BRIEF.md";

function readBriefs(): any[] {
  try {
    if (!fs.existsSync(BRIEFS_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(BRIEFS_PATH, "utf-8"));
    return Array.isArray(parsed?.briefs) ? parsed.briefs : [];
  } catch {
    return [];
  }
}

function readHistory(): any[] {
  try {
    if (!fs.existsSync(HISTORY_PATH)) return [];
    return JSON.parse(fs.readFileSync(HISTORY_PATH, "utf-8"));
  } catch {
    return [];
  }
}

export async function GET() {
  return NextResponse.json({ briefs: readBriefs() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sessionId = String(body.sessionId || body.id || `thumb_${Date.now()}`);
    const now = new Date().toISOString();

    const record = {
      id: sessionId,
      sessionTitle: String(body.sessionTitle || "Untitled Thumbnail Project").trim(),
      clientName: String(body.clientName || "Dr Kaka (@DrKakaMD)"),
      aspectRatio: String(body.aspectRatio || "16:9"),
      prompt: String(body.prompt || ""),
      referenceImages: Array.isArray(body.referenceImages) ? body.referenceImages : [],
      characterImages: Array.isArray(body.characterImages) ? body.characterImages : [],
      brandConfig: body.brandConfig || {},
      selectedSkillNames: Array.isArray(body.selectedSkillNames) ? body.selectedSkillNames : [],
      markdown: String(body.markdown || ""),
      updatedAt: now,
    };

    const existingBriefs = readBriefs().filter((b: any) => b.id !== sessionId);
    const updatedBriefs = [record, ...existingBriefs].slice(0, 30);

    // Also keep per-project metadata synced in history.json so Project Cards stay self-contained
    let updatedSession: any = null;
    const history = readHistory();
    const hIdx = history.findIndex((s: any) => s.id === sessionId);
    if (hIdx >= 0) {
      updatedSession = {
        ...history[hIdx],
        title: record.sessionTitle || history[hIdx].title,
        clientName: record.clientName || history[hIdx].clientName,
        aspectRatio: record.aspectRatio || history[hIdx].aspectRatio,
        conceptPrompt: record.prompt,
        referenceImages: record.referenceImages,
        characterImages: record.characterImages,
        updatedAt: now,
      };
      history[hIdx] = updatedSession;
    } else {
      updatedSession = {
        id: sessionId,
        title: record.sessionTitle,
        clientName: record.clientName,
        aspectRatio: record.aspectRatio,
        conceptPrompt: record.prompt,
        referenceImages: record.referenceImages,
        characterImages: record.characterImages,
        createdAt: now,
        updatedAt: now,
        versions: [],
      };
      history.unshift(updatedSession);
    }

    let diskSaved = false;
    try {
      fs.mkdirSync(path.dirname(BRIEFS_PATH), { recursive: true });
      fs.writeFileSync(BRIEFS_PATH, JSON.stringify({ briefs: updatedBriefs }, null, 2), "utf-8");

      fs.mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
      fs.writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2), "utf-8");

      if (fs.existsSync(path.dirname(OBSIDIAN_BRIEF_MIRROR)) && record.markdown) {
        fs.writeFileSync(OBSIDIAN_BRIEF_MIRROR, record.markdown, "utf-8");
      }
      diskSaved = true;
    } catch {
      diskSaved = false;
    }

    return NextResponse.json({
      ok: true,
      diskSaved,
      brief: record,
      briefs: updatedBriefs,
      session: updatedSession,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save thumbnail brief" },
      { status: 500 }
    );
  }
}
