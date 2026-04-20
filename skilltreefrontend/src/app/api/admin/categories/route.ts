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

  try {
    const res = await fetch(`${LARAVEL_BASE}/categories`, {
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
        message: "A kategóriák lekérése sikertelen.",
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

  const body = await req.text();

  try {
    const res = await fetch(`${LARAVEL_BASE}/categories`, {
      method: "POST",
      headers: {
        "content-type": req.headers.get("content-type") ?? "application/json",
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
        message: "A kategória létrehozása sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}
