// ...existing code...
import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
  return NextResponse.json(
    { message: "LARAVEL_API_URL nincs beállítva." },
    { status: 500 },
  );
}

export async function GET(req: Request) {
  if (!LARAVEL_BASE) {
    return missingBaseResponse();
  }

  const url = new URL(req.url);
  const qs = url.search; // átadja a query paramokat

  try {
    const res = await fetch(`${LARAVEL_BASE}/courses${qs}`, {
      method: "GET",
      headers: {
        // ha kell, átadjuk az auth tokent
        Authorization: req.headers.get("authorization") ?? "",
        accept: req.headers.get("accept") ?? "application/json",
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
  } catch (error) {
    return NextResponse.json(
      {
        message: "A kurzusok lekérése sikertelen.",
        error: error instanceof Error ? error.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}


export async function POST(req: Request) {
  if (!LARAVEL_BASE) {
    return missingBaseResponse();
  }

  try {
    // 1. Read the body as FormData, NOT as text!
    const formData = await req.formData();
    
    const res = await fetch(`${LARAVEL_BASE}/courses`, {
      method: "POST",
      headers: {
        // IMPORTANT: Do NOT pass the "content-type" header here! 
        // Let the server automatically generate a new boundary for the FormData.
        accept: req.headers.get("accept") ?? "application/json",
        Authorization: req.headers.get("authorization") ?? "",
      },
      body: formData, // Pass the intact FormData directly to Laravel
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
  } catch (error) {
    return NextResponse.json(
      {
        message: "A kurzus létrehozása sikertelen.",
        error: error instanceof Error ? error.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}