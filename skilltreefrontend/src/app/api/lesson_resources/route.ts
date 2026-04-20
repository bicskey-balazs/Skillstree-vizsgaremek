import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const LARAVEL_BASE = process.env.LARAVEL_API_URL;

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

    try{

        const body = await req.arrayBuffer(); 
    
        const res = await fetch(`${LARAVEL_BASE}/lesson_resources`, {
            method: "POST",
            headers: {
                // We MUST forward the exact content-type from the browser
                // because it contains the "boundary" ID that separates the fields.
                "content-type": req.headers.get("content-type") || "multipart/form-data",
                "accept": "application/json",
                authorization: req.headers.get("authorization") ?? "",
            },
            body: body, // Send the raw bytes
        });
        if (res.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }
        if (!res.ok) {
            const data = await res.text();
            return NextResponse.json(
                {
                    message: messageFromUpstream(data),
                    status: res.status,
                },
                { status: res.status }
            );
        }

        const data = await res.text();
        return new NextResponse(data, { status: res.status });
    }
    // We get the RAW bytes (the ArrayBuffer)
    catch (error) {
        console.error("Error in /lesson_resources POST:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}