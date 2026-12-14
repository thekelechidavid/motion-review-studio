import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { execFile } from "child_process";
import util from "util";

const execFilePromise = util.promisify(execFile);

export async function POST(req: NextRequest) {
  const tmpFiles: string[] = [];
  try {
    const formData = await req.formData();
    const audio = formData.get("audio") as File | null;
    const apiKey = (formData.get("apiKey") as string | null) || undefined;
    if (!audio) {
      return NextResponse.json({ error: "Missing audio file" }, { status: 400 });
    }

    const ext = audio.type.includes("wav") ? "wav" : audio.type.includes("mp3") || audio.type.includes("mpeg") ? "mp3" : "webm";
    const tmpAudio = path.join(os.tmpdir(), `thumb_audio_${Date.now()}.${ext}`);
    const tmpJob = path.join(os.tmpdir(), `thumb_audio_job_${Date.now()}.json`);
    tmpFiles.push(tmpAudio, tmpJob);

    const buf = Buffer.from(await audio.arrayBuffer());
    fs.writeFileSync(tmpAudio, buf);
    fs.writeFileSync(
      tmpJob,
      JSON.stringify({
        audioPath: tmpAudio,
        mimeType: audio.type || "audio/webm",
        apiKey: apiKey ? apiKey.trim() : undefined,
      }),
      "utf-8"
    );

    const scriptPath = path.join(process.cwd(), "scripts", "thumbnail_engine.py");
    const { stdout } = await execFilePromise("python", [scriptPath, "transcribe", tmpJob], {
      maxBuffer: 10 * 1024 * 1024,
    });
    const parsed = JSON.parse(stdout.trim().split("\n").pop() || "{}");
    return NextResponse.json({ transcript: parsed.transcript || "" });
  } catch (err: any) {
    console.error("Audio transcribe error:", err);
    return NextResponse.json(
      { error: err?.stderr || err?.message || "Failed to transcribe audio prompt" },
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
