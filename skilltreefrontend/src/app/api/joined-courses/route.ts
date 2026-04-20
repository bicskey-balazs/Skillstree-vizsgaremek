import { GetSession } from "@/src/session/session";
import { NextResponse } from "next/server";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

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

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function collectCourseIdsFromItem(item: unknown): number[] {
  if (!item || typeof item !== "object") return [];
  if (Array.isArray(item)) return [];

  const obj = item as Record<string, unknown>;

  const direct = toNumber(obj.course_id ?? obj.courseId);
  if (direct) return [direct];

  const maybeCourse = obj.course;
  if (maybeCourse && typeof maybeCourse === "object" && !Array.isArray(maybeCourse)) {
    const nestedId = toNumber((maybeCourse as Record<string, unknown>).id);
    if (nestedId) return [nestedId];
  }

  // Sometimes the list might already be courses.
  const asCourseId = toNumber(obj.id);
  if (asCourseId) return [asCourseId];

  return [];
}

function collectCourseIds(json: unknown): number[] {
  const out: number[] = [];

  const pushFromArray = (arr: unknown[]) => {
    for (const item of arr) {
      out.push(...collectCourseIdsFromItem(item));
    }
  };

  if (Array.isArray(json)) {
    pushFromArray(json);
    return out;
  }

  if (!json || typeof json !== "object") return out;
  const obj = json as Record<string, unknown>;

  // common shapes: { data: [...] }
  if (Array.isArray(obj.data)) {
    pushFromArray(obj.data as unknown[]);
    return out;
  }

  // sometimes: { courseIds: [...] } or { course_ids: [...] }
  if (Array.isArray(obj.courseIds)) {
    for (const id of obj.courseIds as unknown[]) {
      const n = toNumber(id);
      if (n) out.push(n);
    }
    return out;
  }

  if (Array.isArray(obj.course_ids)) {
    for (const id of obj.course_ids as unknown[]) {
      const n = toNumber(id);
      if (n) out.push(n);
    }
    return out;
  }

  return out;
}

export async function GET(req: Request) {
  if (!LARAVEL_BASE) return missingBaseResponse();

  const session = await GetSession();
  if (!session.user?.id || !session.token) {
    return NextResponse.json({ message: "Nincs bejelentkezve." }, { status: 401 });
  }

  const userId = Number(session.user.id);
  if (!Number.isFinite(userId) || userId <= 0) {
    return NextResponse.json({ message: "Hibás user id." }, { status: 400 });
  }

  const candidates = [
    `${LARAVEL_BASE}/user_course_profiles?user_id=${encodeURIComponent(String(userId))}`,
    `${LARAVEL_BASE}/user_course_profiles`,
    `${LARAVEL_BASE}/users/${encodeURIComponent(String(userId))}/courses`,
    `${LARAVEL_BASE}/users/${encodeURIComponent(String(userId))}/joined-courses`,
    `${LARAVEL_BASE}/me/courses`,
    `${LARAVEL_BASE}/me/joined-courses`,
  ];

  const attempts: Array<{ url: string; status: number }> = [];

  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        method: "GET",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${session.token}`,
          accept: "application/json",
        },
      });

      if (res.status === 401) {
        return NextResponse.json({ redirectTo: "/login" }, { status: 401 });
      }

      attempts.push({ url, status: res.status });

      if (res.status === 404) continue;

      const text = await res.text();
      if (!res.ok) {
        // Try next candidate unless it's clearly auth.
        if (res.status === 401 || res.status === 403) {
          return NextResponse.json(
            {
              message: "Nincs jogosultság a csatlakozott kurzusok lekéréséhez.",
              status: res.status,
              details: devDetails(text),
              attempts: process.env.NODE_ENV === "development" ? attempts : undefined,
            },
            { status: res.status },
          );
        }
        continue;
      }

      let json: unknown = null;
      try {
        json = text ? (JSON.parse(text) as unknown) : null;
      } catch {
        json = null;
      }

      const ids = collectCourseIds(json);
      const unique = Array.from(new Set(ids.filter((n) => Number.isFinite(n) && n > 0)));
      unique.sort((a, b) => a - b);

      return NextResponse.json(
        {
          courseIds: unique,
          attempts: process.env.NODE_ENV === "development" ? attempts : undefined,
        },
        { status: 200 },
      );
    } catch {
      // try next
      continue;
    }
  }

  return NextResponse.json(
    {
      message: "Nem sikerült lekérni a csatlakozott kurzusokat az upstream API-ból.",
      attempts: process.env.NODE_ENV === "development" ? attempts : undefined,
    },
    { status: 502 },
  );
}
