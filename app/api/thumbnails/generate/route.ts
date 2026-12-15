import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const maxDuration = 60;

const LOCAL_ENV_PATH = "C:\\Users\\Windows\\Documents\\Agent OS\\.env";

function resolveApiKey(override?: string): string | null {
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

function getHistoryPath(publicDir: string) {
  return path.join(publicDir, "generated-thumbnails", "history.json");
}

function readHistory(publicDir: string) {
  try {
    const p = getHistoryPath(publicDir);
    if (!fs.existsSync(p)) return [];
    return JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch {
    return [];
  }
}

function tryWriteLocalFile(filePath: string, data: Buffer | string) {
  if (process.env.VERCEL) return false;
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, data);
    return true;
  } catch {
    return false;
  }
}

function tryWriteHistory(publicDir: string, data: any[]) {
  if (process.env.VERCEL) return false;
  try {
    const p = getHistoryPath(publicDir);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch {
    return false;
  }
}

function mimeFromExt(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

async function toInlineDataPart(
  src: string,
  publicDir: string
): Promise<{ inlineData: { mimeType: string; data: string } } | null> {
  if (!src) return null;
  if (src.startsWith("data:")) {
    const commaIdx = src.indexOf(",");
    if (commaIdx === -1) return null;
    const header = src.slice(5, commaIdx);
    const mimeType = header.split(";")[0] || "image/png";
    const data = src.slice(commaIdx + 1);
    return { inlineData: { mimeType, data } };
  }

  if (src.startsWith("http://") || src.startsWith("https://")) {
    const res = await fetch(src);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
    return { inlineData: { mimeType, data: buf.toString("base64") } };
  }

  const cleanRel = src.split("?")[0].replace(/^\/+/, "");
  const fullPath =
    path.isAbsolute(src) && fs.existsSync(src)
      ? src
      : path.join(publicDir, cleanRel);

  if (!fs.existsSync(fullPath)) return null;
  const buf = fs.readFileSync(fullPath);
  return {
    inlineData: {
      mimeType: mimeFromExt(fullPath),
      data: buf.toString("base64"),
    },
  };
}

function extractEntry(entry: any, defaultNote: string): { src: string; note: string } {
  if (typeof entry === "string") return { src: entry, note: defaultNote };
  return {
    src: entry?.src || "",
    note: entry?.note || entry?.label || defaultNote,
  };
}

async function callGeminiImage(
  apiKey: string,
  modelId: string,
  parts: any[],
  aspectRatio: string,
  imageSize?: string
) {
  const imageConfig: Record<string, string> = { aspectRatio };
  if (imageSize) imageConfig.imageSize = imageSize;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelId
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
        imageConfig,
      },
    }),
  });

  const json = await res.json();
  if (!res.ok) {
    const msg = json?.error?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  const candidateParts = json?.candidates?.[0]?.content?.parts || [];
  let imageBase64: string | null = null;
  let imageMime = "image/png";
  const notes: string[] = [];

  for (const p of candidateParts) {
    const inline = p.inlineData || p.inline_data;
    if (inline?.data) {
      imageBase64 = inline.data;
      imageMime = inline.mimeType || inline.mime_type || "image/png";
    } else if (p.text) {
      notes.push(String(p.text).trim());
    }
  }

  if (!imageBase64) {
    throw new Error("Model did not return an image.");
  }

  return { imageBase64, imageMime, notes: notes.join("\n") };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sessionId: reqSessionId,
      sessionTitle,
      existingSession,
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
      apiKey: overrideKey,
    } = body;

    if (!prompt || !String(prompt).trim()) {
      return NextResponse.json(
        { error: "Please enter or record a thumbnail prompt." },
        { status: 400 }
      );
    }

    const apiKey = resolveApiKey(overrideKey);
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Gemini API key not configured. Paste your Gemini API key in the studio settings or set GEMINI_API_KEY in Vercel.",
        },
        { status: 400 }
      );
    }

    const publicDir = path.join(process.cwd(), "public");
    const sessionId = reqSessionId || `thumb_${Date.now()}`;

    // Build prompt sections
    const promptSections: string[] = [
      "ROLE: You are an elite YouTube & social thumbnail art director and photorealistic compositor.",
      `FORMAT: Generate ONE finished high-CTR thumbnail image in ${aspectRatio} aspect ratio.`,
    ];

    const brandLines: string[] = [];
    if (brandConfig?.clientName) {
      brandLines.push(`- Client / Brand: ${brandConfig.clientName}`);
    }
    if (Array.isArray(brandConfig?.palette)) {
      const pal = brandConfig.palette
        .filter((c: any) => c?.hex)
        .map((c: any) => `${c.name || "Color"} (${c.hex})`)
        .join(", ");
      if (pal) brandLines.push(`- Exact Brand Palette Hex Codes: ${pal}`);
    }
    if (brandConfig?.primaryFont || brandConfig?.secondaryFont) {
      brandLines.push(
        `- Typography Pairing: Primary headline font '${
          brandConfig.primaryFont || "Poppins ExtraBold"
        }'; Secondary accent font '${
          brandConfig.secondaryFont || "Playfair Display Italic"
        }'.`
      );
    }
    if (brandConfig?.typographyRules) {
      brandLines.push(`- Typography & Casing Rules: ${brandConfig.typographyRules}`);
    }
    if (Array.isArray(uploadedFonts) && uploadedFonts.length > 0) {
      const fontNames = uploadedFonts.map((f: any) => f?.name).filter(Boolean).join(", ");
      if (fontNames) {
        brandLines.push(`- Client Uploaded Font Files (match exact letterforms): ${fontNames}`);
      }
    }
    if (brandLines.length > 0) {
      promptSections.push("CLIENT BRANDING & TYPOGRAPHY SPECIFICATION:\n" + brandLines.join("\n"));
    }

    // Attach local skill files (when running locally) + custom brand docs
    const skillExcerpts: string[] = [];
    for (const sk of selectedSkills || []) {
      try {
        if (sk?.path && fs.existsSync(sk.path)) {
          const rawMd = fs.readFileSync(sk.path, "utf-8").slice(0, 3500);
          skillExcerpts.push(`### AI Skill / Rule: ${sk.name || "Skill"}\n${rawMd}`);
        }
      } catch {}
    }
    for (const bf of customBrandFiles || []) {
      if (bf?.content) {
        skillExcerpts.push(
          `### Uploaded Brand Document: ${bf.name || "Brand Doc"}\n${String(bf.content).slice(0, 3500)}`
        );
      }
    }
    if (skillExcerpts.length > 0) {
      promptSections.push(
        "ATTACHED BRAND GUIDELINES & AI SKILLS:\n" + skillExcerpts.join("\n\n")
      );
    }

    const parts: any[] = [];

    // Reference images
    if (Array.isArray(referenceImages) && referenceImages.length > 0) {
      promptSections.push(
        `REFERENCE IMAGES PROVIDED (${referenceImages.length}): Use these for composition, lighting, contrast, and layout hierarchy — DO NOT copy unrelated faces from reference images.`
      );
      for (let i = 0; i < referenceImages.length; i++) {
        const { src, note } = extractEntry(referenceImages[i], "Composition & style reference");
        const imgPart = await toInlineDataPart(src, publicDir);
        if (imgPart) {
          parts.push({ text: `[Reference Image #${i + 1} — ${note}]` });
          parts.push(imgPart);
        }
      }
    }

    // Character images
    if (Array.isArray(characterImages) && characterImages.length > 0) {
      promptSections.push(
        `CLIENT / CHARACTER SUBJECT IMAGES PROVIDED (${characterImages.length}): Preserve the exact facial likeness, bone structure, hairstyle, skin tone, and identity of this person.`
      );
      for (let i = 0; i < characterImages.length; i++) {
        const { src, label } = {
          src: typeof characterImages[i] === "string" ? characterImages[i] : characterImages[i]?.src,
          label:
            (typeof characterImages[i] === "object" && characterImages[i]?.label) ||
            `Subject #${i + 1}`,
        };
        const imgPart = await toInlineDataPart(src, publicDir);
        if (imgPart) {
          parts.push({
            text: `[Client / Character Subject #${i + 1} — ${label}: Preserve exact facial identity]`,
          });
          parts.push(imgPart);
        }
      }
    }

    // Refine mode base thumbnail
    if (mode === "refine" && baseThumbnailUrl) {
      const basePart = await toInlineDataPart(baseThumbnailUrl, publicDir);
      if (basePart) {
        promptSections.push(
          "REFINEMENT MODE: Below is the current thumbnail draft. Keep what already works and apply ONLY the requested refinements cleanly."
        );
        parts.push({ text: "[Current Thumbnail Draft To Refine]" });
        parts.push(basePart);
      }
    }

    promptSections.push(`CREATIVE DIRECTION / PROMPT:\n${String(prompt).trim()}`);
    promptSections.push(
      "FINAL QUALITY CHECKLIST: Crisp legible thumbnail typography (2-6 punchy words max unless specified), clean subject separation, zero garbled text, zero watermarks."
    );

    parts.push({ text: promptSections.join("\n\n") });

    // Candidate model fallback chain
    const candidateModels = [model];
    for (const fb of [
      "gemini-nano-banana-3",
      "gemini-3-pro-image",
      "gemini-3.1-flash-image",
      "gemini-2.5-flash-image",
    ]) {
      if (!candidateModels.includes(fb)) candidateModels.push(fb);
    }

    let genResult: { imageBase64: string; imageMime: string; notes: string } | null = null;
    let usedModel = model;
    let lastError = "";

    for (const mdl of candidateModels) {
      try {
        genResult = await callGeminiImage(apiKey, mdl, parts, aspectRatio, imageSize);
        usedModel = mdl;
        break;
      } catch (err: any) {
        lastError = err?.message || String(err);
        if (lastError.includes("image_size") || lastError.includes("INVALID_ARGUMENT")) {
          try {
            genResult = await callGeminiImage(apiKey, mdl, parts, aspectRatio);
            usedModel = mdl;
            break;
          } catch (err2: any) {
            lastError = err2?.message || String(err2);
          }
        }
      }
    }

    if (!genResult) {
      throw new Error(`All image models failed. Last error: ${lastError}`);
    }

    // Resolve history & save locally if writable, otherwise return data URL
    const history = readHistory(publicDir);
    let session =
      history.find((s: any) => s.id === sessionId) || existingSession || null;
    const nextVersionNum = session ? (session.versions?.length || 0) + 1 : 1;
    const ext = genResult.imageMime.includes("jpeg") ? "jpg" : "png";
    const fileName = `v${nextVersionNum}_${Date.now()}.${ext}`;
    const outputPath = path.join(publicDir, "generated-thumbnails", sessionId, fileName);

    const savedLocally = tryWriteLocalFile(
      outputPath,
      Buffer.from(genResult.imageBase64, "base64")
    );
    const imageUrl = savedLocally
      ? `/generated-thumbnails/${sessionId}/${fileName}`
      : `data:${genResult.imageMime};base64,${genResult.imageBase64}`;

    const versionEntry = {
      id: `v${nextVersionNum}`,
      version: nextVersionNum,
      mode,
      prompt,
      aspectRatio,
      imageSize,
      modelUsed: usedModel,
      imageUrl,
      notes: genResult.notes || "",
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
      session = {
        ...session,
        versions: [...(session.versions || []), versionEntry],
        updatedAt: new Date().toISOString(),
        title: sessionTitle || session.title,
      };
      const idx = history.findIndex((s: any) => s.id === sessionId);
      if (idx >= 0) history[idx] = session;
      else history.unshift(session);
    }

    tryWriteHistory(publicDir, history);

    return NextResponse.json({
      success: true,
      session,
      version: versionEntry,
    });
  } catch (err: any) {
    console.error("Thumbnail generation error:", err);
    return NextResponse.json(
      { error: err?.message || "Thumbnail generation failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }
    if (!process.env.VERCEL) {
      const publicDir = path.join(process.cwd(), "public");
      const history = readHistory(publicDir).filter((s: any) => s.id !== sessionId);
      tryWriteHistory(publicDir, history);
      const sDir = path.join(publicDir, "generated-thumbnails", sessionId);
      if (fs.existsSync(sDir)) {
        fs.rmSync(sDir, { recursive: true, force: true });
      }
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete session" },
      { status: 500 }
    );
  }
}
