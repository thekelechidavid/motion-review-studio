import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const FILE_PATH = path.join(process.cwd(), "public", "plans", "glp1-part2-design-sheet.json");

export async function GET() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      return NextResponse.json({ selections: {}, notes: {} });
    }
    return NextResponse.json(JSON.parse(fs.readFileSync(FILE_PATH, "utf-8")));
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load design sheet" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const payload = {
      project: body.project || "Dr Kaka - GLP-1 Deep Dive (Part 2)",
      selections: body.selections || {},
      notes: body.notes || {},
      updatedAt: new Date().toISOString(),
    };
    let diskSaved = false;
    try {
      fs.mkdirSync(path.dirname(FILE_PATH), { recursive: true });
      fs.writeFileSync(FILE_PATH, JSON.stringify(payload, null, 2), "utf-8");
      diskSaved = true;
    } catch {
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
      { error: err instanceof Error ? err.message : "Failed to save design sheet" },
      { status: 500 }
    );
  }
}
