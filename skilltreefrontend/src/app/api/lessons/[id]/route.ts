import { GetSession } from "@/src/session/session";
import { NextRequest, NextResponse } from "next/server";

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

    const laravelBase = process.env.LARAVEL_API_URL;
    if (!laravelBase) {
        return NextResponse.json(
            { message: "LARAVEL_API_URL is not defined in environment variables" },
            { status: 500 },
        );
    }

    try{
        const session = await GetSession();
        const incomingAuth = request.headers.get("authorization") ?? "";
        const token = String(session.token ?? "").trim() ? String(session.token) : incomingAuth;
        const response = await fetch(`${laravelBase}/lessons/${id}`, {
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
                message: "Failed to fetch lesson",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 502 },
        );
    }
}



const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function missingBaseResponse() {
    return NextResponse.json({ message: "Missing Laravel API base URL" }, { status: 500 });
}





export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  

  const { id } = await context.params;

  try {
    const url = `${LARAVEL_BASE}/text_channels/${id}`;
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
      return NextResponse.json({ message: "A csatorna nem található." }, { status: 404 });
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