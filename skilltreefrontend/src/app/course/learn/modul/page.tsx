import Link from "next/link";
import Lesson from "@/src/models/Lesson";
import { GetSession } from "@/src/session/session";
import { redirect } from "next/navigation";
import Subcourse from "@/src/models/Subcourse";
import LessonCreateBox from "@/src/components/course/learn/LessonCreateBox";
import { headers } from "next/headers";
import type { CSSProperties } from "react";
import LessonItem from "@/src/components/course/learn/modul/LessonItem";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getBaseUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

function hexToRgbTriplet(input: string): string | null {
  const raw = String(input ?? "").trim();
  const hex = raw.startsWith("#") ? raw.slice(1) : raw;
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    return `${r} ${g} ${b}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `${r} ${g} ${b}`;
  }
  return null;
}

function parseRgbTriplet(triplet: string): { r: number; g: number; b: number } | null {
  const parts = String(triplet).trim().split(/\s+/).map((p) => Number(p));
  if (parts.length !== 3) return null;
  const [r, g, b] = parts;
  if (![r, g, b].every((n) => Number.isFinite(n))) return null;
  return {
    r: Math.max(0, Math.min(255, Math.round(r))),
    g: Math.max(0, Math.min(255, Math.round(g))),
    b: Math.max(0, Math.min(255, Math.round(b))),
  };
}

function relativeLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function blendRgb(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }, t: number) {
  const tt = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * tt),
    g: Math.round(a.g + (b.g - a.g) * tt),
    b: Math.round(a.b + (b.b - a.b) * tt),
  };
}

function ensureInkTriplet(rawTriplet: string, minLum = 0.42, maxLum = 0.92): string {
  const parsed = parseRgbTriplet(rawTriplet);
  if (!parsed) return rawTriplet;

  const lum = relativeLuminance(parsed);
  if (lum >= minLum && lum <= maxLum) return `${parsed.r} ${parsed.g} ${parsed.b}`;

  const target = lum < minLum ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 };
  const want = lum < minLum ? minLum : maxLum;

  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    const mixed = blendRgb(parsed, target, mid);
    const mixedLum = relativeLuminance(mixed);
    if (lum < minLum) {
      if (mixedLum >= want) hi = mid;
      else lo = mid;
    } else {
      if (mixedLum <= want) hi = mid;
      else lo = mid;
    }
  }

  const out = blendRgb(parsed, target, hi);
  return `${out.r} ${out.g} ${out.b}`;
}

function extractCourseRecord(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as Record<string, unknown>;
  if (obj.data && typeof obj.data === "object") return obj.data as Record<string, unknown>;
  return obj;
}

function asRecord(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  return payload as Record<string, unknown>;
}

function pickFirstNonEmptyString(payload: unknown, keys: string[]): string {
  const obj = asRecord(payload);
  if (!obj) return "";
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function normalizeSubcoursePayload(payload: unknown): Subcourse | undefined {
  if (Array.isArray(payload)) {
    const first = payload[0];
    return first && typeof first === "object" ? (first as Subcourse) : undefined;
  }

  const obj = asRecord(payload);
  if (!obj) return undefined;

  const candidate = obj.data ?? obj.subcourse ?? payload;
  if (Array.isArray(candidate)) {
    const first = candidate[0];
    return first && typeof first === "object" ? (first as Subcourse) : undefined;
  }

  if (candidate && typeof candidate === "object") {
    return candidate as Subcourse;
  }

  return undefined;
}

function normalizeLessonsPayload(payload: unknown): Lesson[] {
  if (Array.isArray(payload)) return payload as Lesson[];

  const obj = asRecord(payload);
  if (!obj) return [];

  const candidate = obj.data ?? obj.lessons ?? obj.items;
  if (Array.isArray(candidate)) return candidate as Lesson[];

  return [];
}

function toAbsoluteAssetUrl(rawValue: unknown): string {
  const raw = String(rawValue ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("http")) return raw;
  const base = process.env.NEXT_PUBLIC_API_BASE || "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";
  if (!base) return raw;
  if (raw.startsWith("/")) return `${base}${raw}`;
  return `${base}/${raw}`;
}



export default async function SubcourseLessonPage() {
  const session = await GetSession();
  if (!session || !session.token) {
    redirect("/login");
  }

  type AccentVars = Record<
    "--cc-primary-rgb" | "--cc-secondary-rgb" | "--cc-primary-ink-rgb" | "--cc-secondary-ink-rgb",
    string
  >;

  let accentVars: (CSSProperties & AccentVars) | undefined;

  try {
    const LARAVEL_BASE = process.env.LARAVEL_API_URL;
    if (LARAVEL_BASE && typeof session.activecourseid === "number") {
      const courseRes = await fetch(`${LARAVEL_BASE}/courses/${session.activecourseid}`, {
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${session.token}`,
        },
        cache: "no-store",
      });

      if (courseRes.ok) {
        const coursePayload: unknown = await courseRes.json();
        const courseRecord = extractCourseRecord(coursePayload);
        const primaryHex = String(courseRecord?.primary_color ?? "");
        const secondaryHex = String(courseRecord?.secondary_color ?? "");
        const primaryRawRgb = hexToRgbTriplet(primaryHex) ?? "16 185 129";
        const secondaryRawRgb = hexToRgbTriplet(secondaryHex) ?? "34 197 94";
        const primaryInkRgb = ensureInkTriplet(primaryRawRgb);
        const secondaryInkRgb = ensureInkTriplet(secondaryRawRgb);

        accentVars = {
          "--cc-primary-rgb": primaryRawRgb,
          "--cc-secondary-rgb": secondaryRawRgb,
          "--cc-primary-ink-rgb": primaryInkRgb,
          "--cc-secondary-ink-rgb": secondaryInkRgb,
        };
      }
    }
  } catch {
    // theme is optional
  }
  const subcourseId = session.activesubcourseid || undefined;
  if (!subcourseId) {
    redirect("/course/learn");
  }

  let lessons: Lesson[] = [];
  let selectedSubcourse: Subcourse | undefined = undefined;
  const baseUrl = await getBaseUrl();

  const subcourseres = await fetch(`${baseUrl}/api/subcourses/${subcourseId}`, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
    },
  });

  if (subcourseres.status === 401) {
    redirect("/login");
  }

  if (subcourseres.ok) {
    const subcoursePayload: unknown = await subcourseres.json();
    selectedSubcourse = normalizeSubcoursePayload(subcoursePayload);
  }

  const lessonsres = await fetch(`${baseUrl}/api/subcourses/${subcourseId}/lessons`, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
    },
  });

  if (lessonsres.status === 401) {
    redirect("/login");
  }

  if (lessonsres.ok) {
    const lessonsPayload: unknown = await lessonsres.json();
    lessons = normalizeLessonsPayload(lessonsPayload);
  }
  

  

  if (selectedSubcourse == undefined) {
    return (
      <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8" style={accentVars}>
        <div className="mx-auto max-w-3xl rounded-2xl p-6 learn-shell">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Lessons</p>
          <h1 className="mt-2 text-2xl font-bold text-white">Subcourse not found</h1>
          <p className="mt-3 text-sm text-slate-300">A keresett subcourse nem talalhato a probaadatok kozott.</p>
          <Link
            href="/course/learn"
            className="mt-6 inline-flex rounded-md px-3 py-1.5 text-sm learn-link"
          >
            Back to Modules
          </Link>
        </div>
      </main>
    );
  }

  const subcourseName =
    pickFirstNonEmptyString(selectedSubcourse, ["name", "subcourse_name", "title"]) ||
    `Subcourse #${subcourseId}`;

  const subcourseImageUrl = toAbsoluteAssetUrl(
    pickFirstNonEmptyString(selectedSubcourse, ["image_url", "imageUrl", "image", "banner_img"]) ||
      (selectedSubcourse as Subcourse).image_url,
  );

  return (
    <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8" style={accentVars}>
      <div className="mx-auto max-w-5xl">
        <div className="rounded-2xl p-6 learn-shell">
          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/15 p-4">
            {subcourseImageUrl ? (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-10"
                style={{ backgroundImage: `url(${subcourseImageUrl})` }}
                aria-hidden="true"
              />
            ) : null}
            <div className="absolute inset-0 bg-linear-to-r from-black/65 via-black/25 to-black/65" aria-hidden="true" />

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Lessons</p>
                <h1 className="mt-2 text-2xl font-bold text-white">{subcourseName}</h1>
                <p className="mt-2 text-sm text-slate-300">Module ID: {selectedSubcourse.id}</p>
              </div>
              <div className="flex gap-2">
                <Link href="/course/learn" className="rounded-md px-3 py-1.5 text-sm learn-link">
                  Back to Modules
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-5 learn-headerline" />

          <LessonCreateBox
            subcourseId={subcourseId}
            ownerId={session.activecourseownerid}
            userId={session.user?.id}
            token={session.token}
          />

          <section className="mt-6 grid gap-3">
            {lessons.map((lesson, index) => (
              <LessonItem key={lesson.id} lesson={lesson} index={index} />
            ))}
          </section>
        </div>

        <Link href="/course" className="learn-backchat-fab" aria-label="Back to Chat">
          <span className="learn-backchat-fab__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 8h10M7 12h6m-7 9l3.6-3H20a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v9a2 2 0 002 2h2z"
              />
            </svg>
          </span>
          <span className="learn-backchat-fab__text">
            <span className="learn-backchat-fab__kicker">Back to</span>
            <span className="learn-backchat-fab__title">Chat</span>
          </span>
        </Link>
      </div>
    </main>
  );
}
