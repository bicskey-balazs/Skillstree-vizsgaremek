import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function devDetails(data: string) {
    if (process.env.NODE_ENV === "development") {
        return data.length > 2000 ? `${data.slice(0, 2000)}…` : data;
    }
    return undefined;
}

function messageFromUpstream(data: string) {
    try {
        const parsed = JSON.parse(data) as unknown;
        if (parsed && typeof parsed === "object") {
            const obj = parsed as Record<string, unknown>;
            if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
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
        // ignore
    }

    const trimmed = data.trim();
    if (!trimmed) return "Login sikertelen.";
    return trimmed.split("\n")[0].slice(0, 200);
}

export async function POST(req: Request) {
    try {
        if (!LARAVEL_BASE) {
            return NextResponse.json(
                { message: "LARAVEL_API_URL nincs beállítva." },
                { status: 500 },
            );
        }

        const body = await req.text();
        const res = await fetch(`${LARAVEL_BASE}/login`, {
            method: "POST",
            headers: {
                "content-type": req.headers.get("content-type") ?? "application/json",
                accept: req.headers.get("accept") ?? "application/json",
            },
            body,
        });

        const text = await res.text();
        const json = (() => {
            if (!text) return null;
            try {
                return JSON.parse(text) as unknown;
            } catch {
                return null;
            }
        })();

        if (!res.ok) {
            console.error(
                `[login proxy] POST ${LARAVEL_BASE}/login -> ${res.status}`,
                text ? text.slice(0, 2000) : "(empty)",
            );
            const message = messageFromUpstream(text);
            return NextResponse.json(
                { message, status: res.status, details: devDetails(text) },
                { status: res.status },
            );
        }

        const session = await GetSession();
        if (json && typeof json === "object") {
            const obj = json as { user?: unknown; token?: unknown };
            session.user = obj.user as never;
            session.token = typeof obj.token === "string" ? obj.token : undefined;
            await session.save();
        }

        if (json) return NextResponse.json(json, { status: res.status });

        return new NextResponse(text, {
            status: res.status,
            headers: {
                "content-type": res.headers.get("content-type") ?? "text/plain",
            },
        });
    } catch (error) {
        return NextResponse.json(
            {
                message: "A bejelentkezés sikertelen.",
                error: error instanceof Error ? error.message : "Ismeretlen hiba.",
            },
            { status: 502 },
        );
    }
}
