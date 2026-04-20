import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

function toSubcourseId(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

export async function POST(req: Request) {
  try {
    const session = await GetSession();
    if (!session.user || !session.token) {
      return NextResponse.json({ message: "Nincs bejelentkezve." }, { status: 401 });
    }

    let body: unknown = null;
    try {
      body = await req.json();
    } catch {
      body = null;
    }

    const obj = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const subcourseId = toSubcourseId(obj.subcourseId ?? obj.subcourse_id ?? obj.id);

    if (!subcourseId || subcourseId <= 0) {
      return NextResponse.json({ message: "Hibás subcourseId." }, { status: 400 });
    }

    
    session.activesubcourseid = subcourseId;
    delete session.activelessonid;
    await session.save();
    

    return NextResponse.json({ ok: true, subcourseId }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        message: "A csatorna kiválasztása sikertelen.",
        error: error instanceof Error ? error.message : "Ismeretlen hiba.",
      },
      { status: 500 },
    );
  }
}
