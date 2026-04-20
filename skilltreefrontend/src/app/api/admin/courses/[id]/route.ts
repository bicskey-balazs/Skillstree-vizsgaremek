import { NextResponse } from "next/server";
import { requireAdminSession, toBearerAuth } from "@/src/app/api/admin/_auth";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

function jsonToFormUrlEncoded(bodyText: string) {
  try {
    const parsed = JSON.parse(bodyText) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "";
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value === undefined || value === null) continue;
      if (typeof value === "string") params.set(key, value);
      else if (typeof value === "number") params.set(key, String(value));
      else if (typeof value === "boolean") params.set(key, value ? "1" : "0");
    }
    return params.toString();
  } catch {
    return "";
  }
}

function missingBaseResponse() {
  return NextResponse.json(
    { message: "LARAVEL_API_URL nincs beállítva." },
    { status: 500 },
  );
}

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
  if (!trimmed) return "Upstream error";
  return trimmed.split("\n")[0].slice(0, 200);
}

function upstreamCourseUrls(base: string, id: string) {
  const encodedId = encodeURIComponent(id);
  return [
    `${base}/courses/${encodedId}`,
    `${base}/course/${encodedId}`,
    `${base}/admin/courses/${encodedId}`,
  ];
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  const { session, error } = await requireAdminSession();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.text();
  const upstreamAttempts: Array<{ url: string; status: number }> = [];

  try {
    const headers = {
      "content-type": req.headers.get("content-type") ?? "application/json",
      accept: req.headers.get("accept") ?? "application/json",
      Authorization: toBearerAuth(String(session.token ?? "")),
    };

    const attemptPut = async (url: string) => {
      let res = await fetch(url, {
        method: "PUT",
        headers,
        body,
      });

      // Some backends (common in Laravel setups) don't accept PUT/DELETE directly.
      // Fallback to method override.
      if (res.status === 405) {
        res = await fetch(url, {
          method: "POST",
          headers: {
            ...headers,
            "X-HTTP-Method-Override": "PUT",
          },
          body,
        });
      }

      if (res.status === 405) {
        const formBody = jsonToFormUrlEncoded(body);
        res = await fetch(url, {
          method: "POST",
          headers: {
            accept: req.headers.get("accept") ?? "application/json",
            Authorization: toBearerAuth(String(session.token ?? "")),
            "content-type": "application/x-www-form-urlencoded",
          },
          body: `_method=PUT${formBody ? `&${formBody}` : ""}`,
        });
      }

      upstreamAttempts.push({ url, status: res.status });

      return res;
    };

    let url = `${LARAVEL_BASE}/courses/${encodeURIComponent(id)}`;
    let res = await attemptPut(url);

    // Some backends mount course update under a different prefix; retry on 404.
    if (res.status === 404) {
      for (const candidate of upstreamCourseUrls(LARAVEL_BASE, id)) {
        if (candidate === url) continue;
        const next = await attemptPut(candidate);
        if (next.status !== 404) {
          url = candidate;
          res = next;
          break;
        }
      }
    }

    if (res.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
    }

    const data = await res.text();

    if (!res.ok) {
      console.error(
        `[admin proxy] PUT ${url} -> ${res.status}`,
        data ? data.slice(0, 2000) : "(empty)",
      );
      return NextResponse.json(
        {
          message: messageFromUpstream(data),
          status: res.status,
          details: devDetails(data),
          upstreamAttempts:
            process.env.NODE_ENV === "development" ? upstreamAttempts : undefined,
        },
        { status: res.status },
      );
    }

    if (res.status === 204 || res.status === 205 || res.status === 304) {
      return new NextResponse(null, { status: res.status });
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
        message: "A kurzus frissítése sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  const { session, error } = await requireAdminSession();
  if (error) return error;

  const { id } = await context.params;
  const upstreamAttempts: Array<{ url: string; status: number }> = [];

  try {
    const headers = {
      accept: req.headers.get("accept") ?? "application/json",
      Authorization: toBearerAuth(String(session.token ?? "")),
    };

    const attemptDelete = async (url: string) => {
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

      upstreamAttempts.push({ url, status: res.status });

      return res;
    };

    let url = `${LARAVEL_BASE}/courses/${encodeURIComponent(id)}`;
    let res = await attemptDelete(url);

    // Some backends mount course delete under a different prefix; retry on 404.
    if (res.status === 404) {
      for (const candidate of upstreamCourseUrls(LARAVEL_BASE, id)) {
        if (candidate === url) continue;
        const next = await attemptDelete(candidate);
        if (next.status !== 404) {
          url = candidate;
          res = next;
          break;
        }
      }
    }

    if (res.status === 401) {
      return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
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
          details: devDetails(data),
          upstreamAttempts:
            process.env.NODE_ENV === "development" ? upstreamAttempts : undefined,
        },
        { status: res.status },
      );
    }

    if (res.status === 204 || res.status === 205 || res.status === 304) {
      return new NextResponse(null, { status: res.status });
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
        message: "A kurzus törlése sikertelen.",
        error: err instanceof Error ? err.message : "Ismeretlen hiba.",
      },
      { status: 502 },
    );
  }
}
