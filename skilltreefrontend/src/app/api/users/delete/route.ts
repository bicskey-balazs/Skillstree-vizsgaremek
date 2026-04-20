import { NextResponse } from "next/server";
import { GetSession } from "@/src/session/session"; // Use your exact import path

export async function DELETE(request: Request) {
    const session = await GetSession();

    if (!session || !session.token || !session.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const LARAVEL_BASE = process.env.LARAVEL_API_URL;

    try {
        // Call the Laravel destroy method
        const res = await fetch(`${LARAVEL_BASE}/users/${session.user.id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${session.token}`,
                "Accept": "application/json",
            },
        });

        if (res.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }

        if (!res.ok) {
            return NextResponse.json({ error: "Failed to delete account in backend" }, { status: res.status });
        }

        // If successful, return a 200 OK. 
        return NextResponse.json({ success: true }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}