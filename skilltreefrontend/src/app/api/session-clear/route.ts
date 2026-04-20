import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

export async function POST() {
    const session = await GetSession();

    delete session.activecourseid;
    delete session.activecourseownerid;
    delete session.activetextchannelid;
    delete session.activesubcourseid;
    delete session.activelessonid;
    await session.save();

    return NextResponse.json({ ok: true }, { status: 200 });
}