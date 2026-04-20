import { GetSession } from "@/src/session/session";
import { NextRequest, NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

export async function POST(req: NextRequest) {
    if (!LARAVEL_BASE) {
        return new NextResponse("LARAVEL_API_URL nincs beállítva.", { status: 500 });
    }

    const session = await GetSession();

    if (!session || !session.user || !session.token) {
        return new NextResponse("Unauthorized", { status: 401 });
    }


    try {
        const body = await req.json();

        console.log(`SENDING TO LARAVEL URL: ${LARAVEL_BASE}/users/${session.user.id}`);

        // Send the PUT request to Laravel's resource controller
        const res = await fetch(`${LARAVEL_BASE}/users/${session.user.id}`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${session.token}`,
                "Accept": "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                _method: "PUT", // Laravel expects this for method spoofing
                name: body.name,
                email: body.email,
            }),
        });

        if (res.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }

        if (!res.ok) {
            const errorData = await res.text();
            return new NextResponse(errorData, { status: res.status });
        }

        // Update the session with the new data
        session.user.name = body.name;
        session.user.email = body.email;
        await session.save();

        return new NextResponse("Sikeres mentés", { status: 200 });

    } catch (error) {
        console.error("Update details error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
        // return new NextResponse(`SENDING TO LARAVEL URL: ${LARAVEL_BASE}/users/${session.user.id}`, { status: 500 });
    }
}