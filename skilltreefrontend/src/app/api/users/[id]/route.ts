import { GetSession } from "@/src/session/session";
import { NextRequest, NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
    return new NextResponse("LARAVEL_API_URL nincs beállítva.", { status: 500 });
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },){
    if (!LARAVEL_BASE) {
        return missingBaseResponse();
    }
    const session = await GetSession();

    try {

        const { id } = await params;
        const res = await fetch(`${LARAVEL_BASE}/users/${id}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${req.headers.get("authorization")?.replace("Bearer ", "") ?? ""}`,
                accept: req.headers.get("accept") ?? "application/json",

            }
        });

        if (res.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }
        
        const data = await res.json();
        
        session.user!.profile_picture = data.profile_picture;
        
        await session.save();

        // return new NextResponse(JSON.stringify(session), {status: 418});

        if(!res.ok){
            return new NextResponse("Failed to fetch user data", { status: res.status });
        }

        return new NextResponse(JSON.stringify(data), { status: res.status });


    } catch (error) {
        console.error("Fetch error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
    }