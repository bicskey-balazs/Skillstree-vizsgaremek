import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const LARAVEL_BASE = process.env.LARAVEL_API_URL;
    if (!LARAVEL_BASE) {
        return NextResponse.json({ message: "LARAVEL_API_URL is not defined" }, { status: 500 });
    }

    // 1. Get the session and the token!
    const session = await GetSession();
    if (!session.user || !session.token) {
        return NextResponse.json({ message: "Nincs bejelentkezve." }, { status: 401 });
    }

    const body = await req.arrayBuffer(); 

    const res = await fetch(`${LARAVEL_BASE}/upload/image-upload`, {
        method: "POST",
        headers: {
            "content-type": req.headers.get("content-type") || "multipart/form-data",
            "accept": "application/json",
            "Authorization": `Bearer ${String(session.token).trim()}`,
        },
        body: body, 
    });

    const data = await res.text();
    
    return new NextResponse(data, { 
        status: res.status,
        headers: {
            "Content-Type": "application/json"
        }
    });
}