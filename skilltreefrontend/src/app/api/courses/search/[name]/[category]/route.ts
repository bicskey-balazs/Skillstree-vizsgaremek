import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
  return NextResponse.json(
    { message: "LARAVEL_API_URL nincs beállítva." },
    { status: 500 },
  );
}

export async function GET(
  req: Request,
  context: { params: Promise<{ name: string; category: string }> },
) {
  if (!LARAVEL_BASE) {
    return missingBaseResponse();
  }

  const { name, category } = await context.params;

  try {
    const res = await fetch(
      `${LARAVEL_BASE}/courses/search/${encodeURIComponent(name)}/${encodeURIComponent(category)}`,
      {
        method: "GET",
        headers: {
          Authorization: req.headers.get("authorization") ?? "",
          accept: req.headers.get("accept") ?? "application/json",
        },
      },
    );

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
        message: "A kurzusok keresése/szűrése sikertelen.",
        error: error instanceof Error ? error.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}
