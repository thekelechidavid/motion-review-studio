import { NextRequest, NextResponse } from "next/server";
import fs from "fs";

export const maxDuration = 45;

const LOCAL_ENV_PATH = "C:\\Users\\Windows\\Documents\\Agent OS\\.env";

function resolveApiKey(override?: string | null): string | null {
  if (override && override.trim()) return override.trim();
  if (process.env.GEMINI_API_KEY?.trim()) return process.env.GEMINI_API_KEY.trim();
  try {
    if (fs.existsSync(LOCAL_ENV_PATH)) {
      const lines = fs.readFileSync(LOCAL_ENV_PATH, "utf-8").split(/\r?\n/);
      for (const line of lines) {
        if (line.startsWith("GEMINI_API_KEY=")) {
          return line.split("=", 2)[1].trim().replace(/^["']|["']$/g, "");
        }
      }
    }
  } catch {}
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audio = formData.get("audio") as File | null;
    const overrideKey = formData.get("apiKey") as string | null;
    if (!audio) {
      return NextResponse.json({ error: "Missing audio file" }, { status: 400 });
    }

    const apiKey = resolveApiKey(overrideKey);
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key not configured for audio transcription." },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await audio.arrayBuffer());
    const mimeType = audio.type || "audio/webm";
    const b64 = buf.toString("base64");

    const promptText =
      "Transcribe this voice note from a video creator/designer describing a thumbnail design or refinement. " +
      "Preserve exact headline words, colors, positions, and brand cues verbatim. " +
      "Output ONLY the clean transcribed prompt text without quotes or commentary.";

    const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"];
    let lastError = "";

    for (const mdl of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          mdl
        )}:generateContent?key=${encodeURIComponent(apiKey)}`;

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { inlineData: { mimeType, data: b64 } },
                  { text: promptText },
                ],
              },
            ],
          }),
        });

        const json = await res.json();
        if (!res.ok) {
          lastError = json?.error?.message || `HTTP ${res.status}`;
          continue;
        }

        const transcript =
          json?.candidates?.[0]?.content?.parts
            ?.map((p: any) => p.text || "")
            .join("")
            .trim() || "";

        return NextResponse.json({ transcript, modelUsed: mdl });
      } catch (e: any) {
        lastError = e?.message || String(e);
      }
    }

    throw new Error(`Audio transcription failed: ${lastError}`);
  } catch (err: any) {
    console.error("Audio transcribe error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to transcribe audio prompt" },
      { status: 500 }
    );
  }
}
