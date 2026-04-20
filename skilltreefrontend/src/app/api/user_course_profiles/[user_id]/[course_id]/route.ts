import { NextResponse } from "next/server";
import { TakeMembercount } from "@/src/lib/ssr/leave";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
    return NextResponse.json({ message: "Missing Laravel API base URL" }, { status: 500 });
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
    return trimmed ? trimmed.split("\n")[0].slice(0, 200) : "Upstream error";
}



export async function DELETE(
  req: Request,
  context: { params: Promise<{ user_id: string; course_id: string }> },
) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  

  const { user_id, course_id } = await context.params;

  try {
    const url = `${LARAVEL_BASE}/user_course_profiles/${user_id}/${course_id}`;
    const headers = {
      accept: req.headers.get("accept") ?? "application/json",
      Authorization: req.headers.get("authorization") ?? "",
    };

    const spoofDelete = async () => {
      // Laravel-friendly method spoofing: POST + _method=DELETE.
      let res = await fetch(url, {
        method: "POST",
        headers: {
          ...headers,
          "content-type": "application/x-www-form-urlencoded",
          "X-HTTP-Method-Override": "DELETE",
        },
        body: "_method=DELETE",
      });

      
      // Some proxies strip X-HTTP-Method-Override; retry with body-only spoof.
      if (res.status === 405) {
        res = await fetch(url, {
          method: "POST",
          headers: {
            ...headers,
            "content-type": "application/x-www-form-urlencoded",
          },
          body: "_method=DELETE",
        });
      }
      

      return res;
    };

    const plainPostDelete = async () => {
      // Some APIs expose deletion as POST (non-REST). Try this last.
      return fetch(url, {
        method: "POST",
        headers: {
          ...headers,
          "content-type": "application/x-www-form-urlencoded",
        },
        body: "action=delete",
      });
    };

    let res: Response;
    try {
      res = await fetch(url, {
        method: "DELETE",
        headers,
      });
    } catch {
      res = await spoofDelete();
    }

    if (res.status === 405) {
      res = await spoofDelete();
    }

    if (!res.ok) {
      // Final fallback for backends that only accept POST deletes.
      try {
        const postRes = await plainPostDelete();
        if (postRes.ok) res = postRes;
      } catch {
        // ignore
      }
    }

    if (res.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }
    if(res.status === 404){
      return NextResponse.json({ message: "A felhasználó már nem tagja a kurzusnak!" }, { status: 404 });
    }

    const data = await res.text();

    if (!res.ok) {
      console.error(
        `[admin proxy] DELETE ${url} -> ${res.status}`,
        data ? data.slice(0, 2000) : "(empty)",
      );
      return NextResponse.json(
        {
          message: messageFromUpstream(data),
          status: res.status,
          
        },
        { status: res.status },
      );
    }

    // IMPORTANT: upstream often returns 204 on successful delete; we still need to update membercount.
    await TakeMembercount(Number(course_id));

    if (res.status === 204) {
      return new NextResponse(null, {
        status: 204,
      });
    }

    return new NextResponse(data, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        message: "A kategória törlése sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}