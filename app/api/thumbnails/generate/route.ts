import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { execFile } from "child_process";
import util from "util";

const execFilePromise = util.promisify(execFile);

function getHistoryPath(publicDir: string) {
  return path.join(publicDir, "generated-thumbnails", "history.json");
}

function readHistory(publicDir: string) {
  const p = getHistoryPath(publicDir);
  if (!fs.existsSync(p)) return [];
  try {
    return JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch {
    return [];
  }
}

function writeHistory(publicDir: string, data: any[]) {
  const p = getHistoryPath(publicDir);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
}

export async function POST(req: NextRequest) {
  const tmpFiles: string[] = [];
  try {
    const body = await req.json();
    const {
      sessionId: reqSessionId,
      sessionTitle,
      mode = "create",
      prompt,
      aspectRatio = "16:9",
      imageSize = "2K",
      model = "gemini-nano-banana-3",
      brandConfig,
      selectedSkills = [],
      customBrandFiles = [],
      uploadedFonts = [],
      referenceImages = [],
      characterImages = [],
      baseThumbnailUrl = null,
      apiKey,
    } = body;

    if (!prompt || !String(prompt).trim()) {
      return NextResponse.json({ error: "Please enter or record a thumbnail prompt." }, { status: 400 });
    }

    const publicDir = path.join(process.cwd(), "public");
    const sessionId = reqSessionId || `thumb_${Date.now()}`;
    const sessionDir = path.join(publicDir, "generated-thumbnails", sessionId);
    fs.mkdirSync(sessionDir, { recursive: true });

    const history = readHistory(publicDir);
    let session = history.find((s: any) => s.id === sessionId);
    const nextVersionNum = session ? (session.versions?.length || 0) + 1 : 1;
    const fileName = `v${nextVersionNum}_${Date.now()}.png`;
    const outputPath = path.join(sessionDir, fileName);
    const publicUrl = `/generated-thumbnails/${sessionId}/${fileName}`;

    const jobPayload = {
      mode,
      prompt,
      aspectRatio,
      imageSize,
      model,
      brandConfig,
      selectedSkills,
      customBrandFiles,
      uploadedFonts,
      referenceImages,
      characterImages,
      baseThumbnailUrl,
      apiKey: apiKey ? String(apiKey).trim() : undefined,
      publicDir,
      outputPath,
    };

    const tmpJob = path.join(os.tmpdir(), `thumb_gen_${Date.now()}.json`);
    tmpFiles.push(tmpJob);
    fs.writeFileSync(tmpJob, JSON.stringify(jobPayload), "utf-8");

    const scriptPath = path.join(process.cwd(), "scripts", "thumbnail_engine.py");
    const { stdout } = await execFilePromise("python", [scriptPath, "generate", tmpJob], {
      maxBuffer: 20 * 1024 * 1024,
    });

    const resultLine = stdout.trim().split("\n").pop() || "{}";
    const result = JSON.parse(resultLine);

    const versionEntry = {
      id: `v${nextVersionNum}`,
      version: nextVersionNum,
      mode,
      prompt,
      aspectRatio,
      imageSize,
      modelUsed: result.modelUsed || model,
      imageUrl: publicUrl,
      notes: result.notes || "",
      parentUrl: baseThumbnailUrl || null,
      createdAt: new Date().toISOString(),
    };

    if (!session) {
      session = {
        id: sessionId,
        title: sessionTitle || String(prompt).slice(0, 56),
        clientName: brandConfig?.clientName || "Custom Client",
        aspectRatio,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        versions: [versionEntry],
      };
      history.unshift(session);
    } else {
      session.versions = [...(session.versions || []), versionEntry];
      session.updatedAt = new Date().toISOString();
      if (sessionTitle) session.title = sessionTitle;
    }

    writeHistory(publicDir, history);

    return NextResponse.json({
      success: true,
      session,
      version: versionEntry,
    });
  } catch (err: any) {
    console.error("Thumbnail generation error:", err);
    return NextResponse.json(
      { error: err?.stderr || err?.message || "Thumbnail generation failed" },
      { status: 500 }
    );
  } finally {
    for (const f of tmpFiles) {
      if (fs.existsSync(f)) {
        try {
          fs.unlinkSync(f);
        } catch {}
      }
    }
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const publicDir = path.join(process.cwd(), "public");
    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }
    const history = readHistory(publicDir).filter((s: any) => s.id !== sessionId);
    writeHistory(publicDir, history);
    const sDir = path.join(publicDir, "generated-thumbnails", sessionId);
    if (fs.existsSync(sDir)) {
      fs.rmSync(sDir, { recursive: true, force: true });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to delete session" }, { status: 500 });
  }
}
