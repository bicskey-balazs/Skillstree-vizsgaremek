import { GetSession } from "@/src/session/session";
import { NextRequest, NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

export async function POST(
    req: NextRequest
){


    const session = await GetSession();


    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) {
        return new Response("Unauthorized", { status: 401 });
    }

    try{

        const body = await req.arrayBuffer(); 

        const res = await fetch(`${LARAVEL_BASE}/users/update-profile-picture`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json",
                "content-type": req.headers.get("content-type") || "multipart/form-data",
            },
            body: body,
        });

        if (res.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }
        const data = await res.text();
        
        if(!res.ok){
            return new Response("Failed to upload image", { status: res.status });
        }


        const refresh = await fetch(`${LARAVEL_BASE}/users/${session.user?.id}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                accept: "application/json",
            }
        });

        if (refresh.status === 401) {
            return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
        }

        const refreshData = await refresh.json();
        session.user!.profile_picture = refreshData[0].profile_picture;
        await session.save();


        return new NextResponse(JSON.stringify(data), { status: res.status });
    }

    catch(error){
        console.error("Upload error:", error);
        return new Response("Internal Server Error", { status: 500 });
    }

}
    