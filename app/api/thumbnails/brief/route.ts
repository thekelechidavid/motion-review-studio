import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const BRIEFS_PATH = path.join(process.cwd(), "public", "plans", "thumbnail-briefs.json");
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

export async function GET() {
  return NextResponse.json({ briefs: readBriefs() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || `tb_${Date.now()}`);
    const now = new Date().toISOString();

    const record = {
      id,
      sessionTitle: String(body.sessionTitle || "Untitled Thumbnail Concept").trim(),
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

    const existing = readBriefs().filter((b: any) => b.id !== id);
    const updated = [record, ...existing].slice(0, 20);

    let diskSaved = false;
    try {
      fs.mkdirSync(path.dirname(BRIEFS_PATH), { recursive: true });
      fs.writeFileSync(BRIEFS_PATH, JSON.stringify({ briefs: updated }, null, 2), "utf-8");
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
      briefs: updated,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save thumbnail brief" },
      { status: 500 }
    );
  }
}
