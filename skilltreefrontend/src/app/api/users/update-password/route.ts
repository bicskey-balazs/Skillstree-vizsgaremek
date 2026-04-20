import { NextResponse } from "next/server";
import { GetSession } from "@/src/session/session";

export async function POST(request: Request) {
    const session = await GetSession();

    // Kick them out if they aren't logged in
    if (!session || !session.token || !session.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Grab the password data sent from your React component
    const body = await request.json();
    const LARAVEL_BASE = process.env.LARAVEL_API_URL;

    try {
        const res = await fetch(`${LARAVEL_BASE}/users/${session.user.id}`, {
            method: "POST", // POST to bypass the server firewall...
            headers: {
                "Authorization": `Bearer ${session.token}`,
                "Accept": "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                _method: "PUT", // ...and tell Laravel to treat it as a PUT!
                current_password: body.current_password,
                password: body.password,
                password_confirmation: body.password_confirmation,
            }),
        });

        if (res.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }

        const data = await res.json();

        // If Laravel rejects it (like a 422 wrong current password), pass the exact error back
        if (!res.ok) {
            return NextResponse.json(data, { status: res.status });
        }

        // If successful
        return NextResponse.json(data, { status: 200 });

    } catch (error) {
        console.error("Password update error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}