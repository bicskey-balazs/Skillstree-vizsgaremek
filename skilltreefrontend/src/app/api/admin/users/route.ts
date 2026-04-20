import { NextResponse } from "next/server";
import { requireAdminSession, toBearerAuth } from "@/src/app/api/admin/_auth";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
  return NextResponse.json(
    { message: "LARAVEL_API_URL nincs beállítva." },
    { status: 500 },
  );
}

export async function GET(req: Request) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  const { session, error } = await requireAdminSession();
  if (error) return error;

  const url = new URL(req.url);
  const qs = url.search;

  try {
    const res = await fetch(`${LARAVEL_BASE}/users${qs}`, {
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
        message: "A felhasználók lekérése sikertelen.",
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
    const res = await fetch(`${LARAVEL_BASE}/users`, {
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
    return new NextResponse(data, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        message: "A felhasználó létrehozása sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}
