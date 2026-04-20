import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

export async function POST(request: Request) {
  if (!LARAVEL_BASE) {
    return NextResponse.json({ message: "LARAVEL_API_URL is not defined" }, { status: 500 });
  }

  try {
    const session = await GetSession();
    if (!session.user || !session.token) {
      return NextResponse.json({ message: "Nincs bejelentkezve." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const textcontent = String(body?.textcontent ?? body?.textContent ?? body?.message ?? "").trim();
    
    // NEW: Grab the attachment path from the frontend payload
    const attachment_path = typeof body?.attachment_path === "string" ? body.attachment_path.trim() : null;

    // NEW: Allow sending if there is EITHER text OR an attachment
    if (!textcontent && !attachment_path) {
      return NextResponse.json({ message: "Hiányzó tartalom." }, { status: 400 });
    }

    const senderId = session.user.id;
    const textChannelId = typeof session.activetextchannelid === "number" ? session.activetextchannelid : null;

    const directChatIdRaw = body?.direct_chat_id ?? body?.directChatId;
    const directChatId = Number.isFinite(Number(directChatIdRaw)) ? Number(directChatIdRaw) : null;
    const color = typeof body?.color === "string" ? body.color.trim() : "";

    if (!textChannelId && !directChatId) {
      return NextResponse.json(
        {
          message:
            "Hiányzó cél: add meg a text_channel_id-t vagy direct_chat_id-t (vagy válassz csatornát a sessionben).",
        },
        { status: 400 },
      );
    }

    // NEW: Include attachment_path in the payload going to Laravel
    const payload: Record<string, unknown> = {
      textcontent,
      sender_id: senderId,
      text_channel_id: textChannelId,
      ...(directChatId ? { direct_chat_id: directChatId } : null),
      ...(color ? { color } : null),
      ...(attachment_path ? { attachment_path } : null), 
    };

    const response = await fetch(`${LARAVEL_BASE}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        accept: request.headers.get("accept") ?? "application/json",
        Authorization: `Bearer ${String(session.token).trim()}`,
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }

    const data = await response.text();

    if (!response.ok) {
      return NextResponse.json({ message: data.trim().slice(0, 500) || "Upstream error" }, { status: response.status });
    }

    return new NextResponse(data, {
      status: response.status,
      headers: {
        "content-type": response.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Failed to create message",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 502 },
    );
  }
}