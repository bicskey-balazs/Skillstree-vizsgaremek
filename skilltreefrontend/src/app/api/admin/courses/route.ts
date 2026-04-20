import { NextResponse } from "next/server";
import { requireAdminSession, toBearerAuth } from "@/src/app/api/admin/_auth";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
  return NextResponse.json(
    { message: "LARAVEL_API_URL nincs beállítva." },
    { status: 500 },
  );
}

function devDetails(data: string) {
  if (process.env.NODE_ENV === "development") {
    return data.length > 2000 ? `${data.slice(0, 2000)}…` : data;
  }
  return undefined;
}

function messageFromUpstream(data: string) {
  try {
    const parsed = JSON.parse(data) as unknown;
    if (parsed && typeof parsed === "object") {
      const obj = parsed as Record<string, unknown>;
      if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
      if (obj.errors && typeof obj.errors === "object") {
        const errorsObj = obj.errors as Record<string, unknown>;
        for (const value of Object.values(errorsObj)) {
          if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) {
            return value[0];
          }
        }
      }
    }
  } catch {
    // ignore
  }

  const trimmed = data.trim();
  if (!trimmed) return "Upstream error";
  return trimmed.split("\n")[0].slice(0, 200);
}

export async function GET(req: Request) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  const { session, error } = await requireAdminSession();
  if (error) return error;

  const url = new URL(req.url);
  const qs = url.search;

  try {
    const res = await fetch(`${LARAVEL_BASE}/courses${qs}`, {
      method: "GET",
      headers: {
        accept: req.headers.get("accept") ?? "application/json",
        Authorization: toBearerAuth(String(session.token ?? "")),
      },
    });

    if (res.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }

    const data = await res.text();
    return new NextResponse(data, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        message: "A kurzusok lekérése sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}

export async function POST(req: Request) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  const { session, error } = await requireAdminSession();
  if (error) return error;

  // Forward raw bytes so this route supports both JSON and multipart/form-data.
  const body = await req.arrayBuffer();

  try {
    const res = await fetch(`${LARAVEL_BASE}/courses`, {
      method: "POST",
      headers: {
        "content-type": req.headers.get("content-type") || "application/octet-stream",
        accept: req.headers.get("accept") ?? "application/json",
        Authorization: toBearerAuth(String(session.token ?? "")),
      },
      body,
    });

    if (res.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }

    const data = await res.text();

    if (!res.ok) {
      console.error(
        `[admin proxy] POST ${LARAVEL_BASE}/courses -> ${res.status}`,
        data ? data.slice(0, 2000) : "(empty)",
      );
      return NextResponse.json(
        {
          message: messageFromUpstream(data),
          status: res.status,
          details: devDetails(data),
        },
        { status: res.status },
      );
    }

    return new NextResponse(data, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        message: "A kurzus létrehozása sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}
