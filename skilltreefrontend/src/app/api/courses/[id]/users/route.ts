import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse(){
    if(!LARAVEL_BASE){
        return new NextResponse("LARAVEL_API_URL environment variable is not set", { status: 500 });
     }   return null;
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    const baseResponse = missingBaseResponse();
    if (baseResponse) {
        return baseResponse;
    }
try{
    const { id } = await context.params;
    const response = await fetch(`${LARAVEL_BASE}/courses/${id}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            accept: request.headers.get("accept") ?? "application/json",
            Authorization: request.headers.get("authorization") ?? "",
        },
    });

    if (response.status === 401) {
        return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }

    if (!response.ok) {
        throw new Error(`Failed to fetch course with id ${id}: ${response.statusText}`);
    }

    const data = await response.text();
    return new NextResponse(data, {
        status: response.status,
        headers: {
            "content-type": response.headers.get("content-type") ?? "application/json",
        },
    });
}catch (error) {
    return NextResponse.json(
        {
            message: "Failed to fetch course",
            error: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 502 },
    );
}
}
