import { NextRequest, NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
    return NextResponse.json(
        { message: "LARAVEL_API_URL nincs beállítva." },
        { status: 500 },
    );
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    if (!LARAVEL_BASE) {
        return missingBaseResponse();
    }

    try {
        const { id } = await params;

        const res = await fetch(`${LARAVEL_BASE}/users/${id}/in_courses`, {
            method: "GET",
            headers: {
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
    } catch (e) {
        return NextResponse.json(
          { message: "A kurzusok lekérése sikertelen." },
          { status: 502 },
         );
    }
}
