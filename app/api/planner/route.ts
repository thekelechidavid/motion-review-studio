import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const PLANS_DIR = path.join(process.cwd(), "public", "plans");
const EXTERNAL_MIRROR_PATH =
  "C:\\Users\\Windows\\Videos\\Dr Kaka New\\GLP1_Deep_Dive_Part2_plan.json";

export async function GET(req: NextRequest) {
  try {
    const id = (req.nextUrl.searchParams.get("id") || "glp1-part2-plan").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );
    const filePath = path.join(PLANS_DIR, `${id}.json`);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json(JSON.parse(raw));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to read plan" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "glp1-part2-plan").replace(/[^a-zA-Z0-9_-]/g, "");
    const payload = {
      title: body.title || "Dr Kaka - GLP-1 Deep Dive (Part 2)",
      lines: Array.isArray(body.lines) ? body.lines : [],
    };
    const serialized = JSON.stringify(payload, null, 2);

    let diskSaved = false;
    try {
      const filePath = path.join(PLANS_DIR, `${id}.json`);
      fs.mkdirSync(PLANS_DIR, { recursive: true });
      fs.writeFileSync(filePath, serialized, "utf-8");
      if (id === "glp1-part2-plan" && fs.existsSync(path.dirname(EXTERNAL_MIRROR_PATH))) {
        fs.writeFileSync(EXTERNAL_MIRROR_PATH, serialized, "utf-8");
      }
      diskSaved = true;
    } catch {
      // Expected on Vercel read-only serverless filesystem; client keeps localStorage persistence
      diskSaved = false;
    }

    return NextResponse.json({
      ok: true,
      diskSaved,
      savedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save plan" },
      { status: 500 }
    );
  }
}
