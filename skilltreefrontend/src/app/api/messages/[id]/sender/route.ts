import { NextRequest, NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse(){
    if(!LARAVEL_BASE){
        return new NextResponse("LARAVEL_API_URL environment variable is not set", { status: 500 });
    }
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const baseResponse = missingBaseResponse();
    if (baseResponse) {
        return baseResponse;
    }
try{

    const authHeader = request.headers.get("authorization") || request.headers.get("Authorization") || "";
    const { id } = await context.params;
    const response = await fetch(`${LARAVEL_BASE}/messages/${id}/sender`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": authHeader,
        },
    }).then(res => {
        console.log(`Response from Laravel for message sender (id: ${id}):`, res);
        return res;
    });

    if (response.status === 401) {
        return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }

    if (!response.ok) {
        return new NextResponse(`Failed to fetch sender for message ${id}`, { status: response.status });
    }
    const data = await response.json();
    return new NextResponse(JSON.stringify(data), {
        headers: {
            "Content-Type": "application/json",
        },
    });
}catch (error) {
    console.error("Error fetching sender:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
}
}