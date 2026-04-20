import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

function toChannelId(value: unknown): number | null {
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
    const channelId = toChannelId(obj.channelId ?? obj.channel_id ?? obj.id);

    if (!channelId || channelId <= 0) {
      return NextResponse.json({ message: "Hibás channelId." }, { status: 400 });
    }

    session.activetextchannelid = channelId;
  delete session.activesubcourseid;
  delete session.activelessonid;
    await session.save();
    console.log(`User ${session.user.id} selected channel ${channelId}.`);

    return NextResponse.json({ ok: true, channelId }, { status: 200 });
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
