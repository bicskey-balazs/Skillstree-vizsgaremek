import { GetSession } from "@/src/session/session";
import { NextRequest, NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function toBearerAuth(token: string) {
    const trimmed = token.trim();
    if (!trimmed) return "";
    return trimmed.toLowerCase().startsWith("bearer ") ? trimmed : `Bearer ${trimmed}`;
}

function messageFromUpstream(data: string) {
    try {
        const parsed = JSON.parse(data) as unknown;
        if (parsed && typeof parsed === "object") {
            const obj = parsed as Record<string, unknown>;
            if (typeof obj.message === "string" && obj.message.trim()) {
                return obj.message;
            }
            if (obj.errors && typeof obj.errors === "object") {
                const errorsObj = obj.errors as Record<string, unknown>;
                for (const value of Object.values(errorsObj)) {
                    if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) {
                        return value[0];
                    }
                }
            }
        }
    } catch {
        // ignore malformed upstream JSON
    }

    const trimmed = data.trim();
    if (!trimmed) return "Upstream error";
    return trimmed.split("\n")[0].slice(0, 200);
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    if(LARAVEL_BASE == undefined) {
        throw new Error("LARAVEL_API_URL is not defined in environment variables");
    }

    try{
        const session = await GetSession();
        const incomingAuth = request.headers.get("authorization") ?? "";
        const token = String(session.token ?? "").trim() ? String(session.token) : incomingAuth;
        const response = await fetch(`${LARAVEL_BASE}/courses/${id}/text_channels`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                accept: request.headers.get("accept") ?? "application/json",
                Authorization: toBearerAuth(String(token ?? "")),
            },
        });

        if (response.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }
        const data = await response.text();

        if (!response.ok) {
            return NextResponse.json(
                {
                    message: messageFromUpstream(data),
                    status: response.status,
                    details: process.env.NODE_ENV === "development" ? data : undefined,
                },
                { status: response.status },
            );
        }

        return new NextResponse(data, {
            status: response.status,
            headers: {
                "content-type": response.headers.get("content-type") ?? "application/json",
            },
        });
    } catch (error) {
        return NextResponse.json(
            {
                message: "Failed to fetch text channels",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 502 },
        );
    }
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    if (LARAVEL_BASE == undefined) {
        throw new Error("LARAVEL_API_URL is not defined in environment variables");
    }

    try {
        const session = await GetSession();
        const incomingAuth = request.headers.get("authorization") ?? "";
        const token = String(session.token ?? "").trim() ? String(session.token) : incomingAuth;

        let body: unknown = null;
        try {
            body = await request.json();
        } catch {
            body = null;
        }

        const obj = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
        if (typeof obj.course_id === "undefined") obj.course_id = Number(id);

        const response = await fetch(`${LARAVEL_BASE}/courses/${id}/text_channels`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                accept: request.headers.get("accept") ?? "application/json",
                Authorization: toBearerAuth(String(token ?? "")),
            },
            body: JSON.stringify(obj),
        });

        if (response.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }

        const data = await response.text();
        if (!response.ok) {
            return NextResponse.json(
                {
                    message: messageFromUpstream(data),
                    status: response.status,
                    details: process.env.NODE_ENV === "development" ? data : undefined,
                },
                { status: response.status },
            );
        }

        return new NextResponse(data, {
            status: response.status,
            headers: {
                "content-type": response.headers.get("content-type") ?? "application/json",
            },
        });
    } catch (error) {
        return NextResponse.json(
            {
                message: "Failed to create text channel",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 502 },
        );
    }
}