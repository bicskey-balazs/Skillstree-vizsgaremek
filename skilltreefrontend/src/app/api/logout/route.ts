// session torlése, kijelentkezés

import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;




export async function POST(request: Request){
    try{
        // session törlése
        const session = await GetSession();
        const token = session.token;
        
        if (LARAVEL_BASE && token) {
            try{

            
            const res = await fetch(`${LARAVEL_BASE}/logout`, {
                method: "POST",
                headers: {
                    accept: "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (res.status === 401) {
                return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
            }
        }
        catch(error){

        }}
        if(typeof(session as { destroy?: unknown }).destroy === "function"){
            session.destroy();
        }
        else{
            session.user = undefined;
            session.token = undefined;
            await session.save();
        }

        return NextResponse.json({ message: "Sikeres kijelentkezés." }, { status: 200 });
    }
    catch(error){
        return NextResponse.json({ message: "Hiba történt a kijelentkezés során." }, { status: 500 });
    }
}