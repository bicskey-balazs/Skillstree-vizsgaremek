import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

function toCourseId(value: unknown): number | null {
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
    if (!session.user) {
      return NextResponse.json({ message: "Nincs bejelentkezve." }, { status: 401 });
    }

    let body: unknown = null;
    try {
      body = await req.json();
    } catch {
      body = null;
    }

    const obj = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const courseId = toCourseId(obj.courseId ?? obj.course_id ?? obj.id);

    if (!courseId || courseId <= 0) {
      return NextResponse.json({ message: "Hibás courseId." }, { status: 400 });
    }

    session.activecourseid = courseId;
  delete session.activesubcourseid;
  delete session.activelessonid;
    await session.save();
    console.log(`User ${session.user.id} selected course ${courseId}.`);

    return NextResponse.json({ ok: true, courseId }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        message: "A kurzus kiválasztása sikertelen.",
        error: error instanceof Error ? error.message : "Ismeretlen hiba.",
      },
      { status: 500 },
    );
  }
}
