import { GetSession } from "@/src/session/session";
import { NextRequest, NextResponse } from "next/server";
import { AddMembercount, isJoinded } from "@/src/lib/ssr/join";

function requestWantsHtml(req: NextRequest) {
  const accept = req.headers.get("accept") ?? "";
  return accept.includes("text/html");
}


const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
  return NextResponse.json(
    { message: "LARAVEL_API_URL nincs beállítva." },
    { status: 500 },
  );
}


export async function POST(req: NextRequest){
  const session = await GetSession()
  if (LARAVEL_BASE == null) {
    return missingBaseResponse();
  }
  if (!session.user?.id || !session.token) {
    const loginUrl = new URL("/login", req.url);
    if (requestWantsHtml(req)) {
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.json(
      { message: "Nincs bejelentkezve.", redirectTo: "/login" },
      { status: 401 },
    );
  }
  //console.log("REQUEST IS:", req.headers)

  const fData = await req.formData()

  const SID = fData.get("SID");

  const userId = Number(session.user.id);
  const courseId = Number(SID);

  if (!Number.isFinite(userId) || userId <= 0 || !Number.isFinite(courseId) || courseId <= 0) {
    return NextResponse.json({ message: "Hibás UID/SID." }, { status: 400 });
  }

  // Ellenőrzés: ha már létezik user_course_profile, akkor ne joinoljon újra
  try {
    const alreadyJoined = await isJoinded(courseId, userId);
    if (alreadyJoined) {
      return NextResponse.json({ message: "Már csatlakoztál ehhez a kurzushoz." }, { status: 409 });
    }
  } catch (e) {
    return NextResponse.json(
      { message: e instanceof Error ? e.message : "Join ellenőrzés sikertelen." },
      { status: 500 },
    );
  }

  const body = {
    user_id: userId,
    course_id: courseId,
    nickname: "asd"
  }

  const fetchParams = {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + session.token,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(body)
  }

  
  try{
    const res = await fetch(`${LARAVEL_BASE}/user_course_profiles`, fetchParams);

    if (res.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }
    const data = await res.text();

    let membercountUpdated = "0";
    let membercountDebug = "";

    // Ha a backend unique constraint (23505) miatt elhasal, az azt jelenti: már létezik a kapcsolat.
    // Ilyenkor kezeljük úgy, mintha már joinolva lenne (409), és NE növeljünk membercount-ot.
    if (!res.ok) {
      const isDuplicate =
        res.status === 409 ||
        data.includes("SQLSTATE[23505]") ||
        data.toLowerCase().includes("duplicate key") ||
        data.toLowerCase().includes("already exists") ||
        data.toLowerCase().includes("unique violation");

      if (isDuplicate) {
        return NextResponse.json(
          { message: "Már csatlakoztál ehhez a kurzushoz." },
          { status: 409 },
        );
      }
    }

    // ha a join sikeres volt, próbáljuk meg növelni a membercount-ot
    if (res.ok) {
      try {
        if (process.env.NODE_ENV === "development") {
          console.info(`[join] AddMembercount start courseId=${courseId}`);
        }
        const dbg = await AddMembercount(courseId);
        membercountUpdated = "1";
        if (dbg && typeof dbg === "object") {
          const anyDbg = dbg as unknown as {
            current?: number;
            next?: number;
            putStatus?: number;
            putBodySnippet?: string;
          };
          membercountDebug = `cur=${anyDbg.current ?? "?"};next=${anyDbg.next ?? "?"};put=${anyDbg.putStatus ?? "?"}`;
        }
        if (process.env.NODE_ENV === "development") {
          console.info(`[join] AddMembercount ok courseId=${courseId}`);
        }
      } catch (e) {
        console.error("AddMembercount failed:", e);
        membercountUpdated = "0";
        membercountDebug = e instanceof Error ? e.message.slice(0, 200) : "membercount error";
      }
    }

    return new NextResponse(data, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
        "x-membercount-updated": membercountUpdated,
        ...(membercountDebug ? { "x-membercount-debug": membercountDebug } : {}),
      },
    });
  }
  catch(e){
    console.log(e)
    return NextResponse.json(
      { message: "A csatlakozás sikertelen." },
      { status: 500 },
    );
  }


}

/* 
{
  "user_id": 0,
  "course_id": 0,
  "nickname": "string"
}

*/