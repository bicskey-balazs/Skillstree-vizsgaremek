import Link from "next/link";
import Subcourse from "@/src/models/Subcourse";
import { GetSession } from "@/src/session/session";
import SubCourseItem from "@/src/components/course/learn/SubCourseItem";
import SubcourseCreateBox from "@/src/components/course/learn/SubcourseCreateBox";
import type { CSSProperties } from "react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const normalizeSubcourses = (payload: unknown): Subcourse[] => {
  if (Array.isArray(payload)) return payload as Subcourse[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const data = obj.data;
    if (Array.isArray(data)) return data as Subcourse[];
  }
  return [];
};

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


//  subCourses: SubCourseCard[] = [
//   {
//     id: "design-system-core",
//     title: "Design System Core",
//     summary: "Komponens API, token strategia es reusable pattern-ek.",
//     lessonCount: 3,
//     level: 3,
//     progress: 42,
//     accent: "from-emerald-400/30 to-cyan-400/20",
//   },
//   {
//     id: "discord-layout-engine",
//     title: "Discord Layout Engine",
//     summary: "Fixed shell, responsive panelek es scroll tervezes.",
//     lessonCount: 4,
//     level: 5,
//     progress: 18,
//     accent: "from-sky-400/30 to-indigo-400/20",
//   },
//   {
//     id: "state-and-data-flow",
//     title: "State and Data Flow",
//     summary: "Client/server komponens hatarok es adatcsatornak kezelese.",
//     lessonCount: 3,
//     level: 4,
//     progress: 0,
//     accent: "from-amber-300/30 to-orange-400/20",
//   },
//   {
//     id: "interaction-polish",
//     title: "Interaction Polish",
//     summary: "Mikrointerakcio, feedback allapotok es UX finomitas.",
//     lessonCount: 3,
//     level: 6,
//     progress: 0,
//     accent: "from-fuchsia-400/25 to-rose-400/20",
//   },
// ];

export default async function CourseLearnPage() {
  const session = await GetSession();

  type AccentVars = Record<
    "--cc-primary-rgb" | "--cc-secondary-rgb" | "--cc-primary-ink-rgb" | "--cc-secondary-ink-rgb",
    string
  >;

  let accentVars: (CSSProperties & AccentVars) | undefined;

  if (!session?.token || typeof session.activecourseid !== "number") {
    return (
      <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl p-6 learn-shell">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Course Learn</p>
          <h1 className="mt-2 text-2xl font-bold text-white">Not authenticated</h1>
          <p className="mt-3 text-sm text-slate-300">Jelentkezz be, majd válassz kurzust.</p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-md px-3 py-1.5 text-sm learn-link"
          >
            Back
          </Link>
        </div>
      </main>
    );
  }

  const LARAVEL_BASE = process.env.LARAVEL_API_URL;
  if (!LARAVEL_BASE) {
    throw new Error("LARAVEL_API_URL is not defined in environment variables");
  }

  try {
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
  } catch {
    // theme is optional; fall back to default vars
  }

  let subcourses: Subcourse[] = [];
  const subcoursesResponse = await fetch(
    `${LARAVEL_BASE}/courses/${session.activecourseid}/subcourses`,
    {
      headers: {
        accept: "application/json",
        Authorization: `Bearer ${session.token}`,
      },
      cache: "no-store",
    },
  );
  if (subcoursesResponse.ok) {
    const subcoursesData: unknown = await subcoursesResponse.json();
    subcourses = normalizeSubcourses(subcoursesData);
  }
  return (
    <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8" style={accentVars}>
      <div className="mx-auto max-w-7xl">
        <div className="rounded-2xl p-5 sm:p-6 learn-shell">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Course Learn</p>
              <h1 className="text-3xl font-bold text-white">Subcourse Modules</h1>
            </div>
          </div>

          <div className="learn-headerline" />

          <SubcourseCreateBox
            courseId={session.activecourseid}
            ownerId={session.activecourseownerid}
            userId={session.user?.id}
            token={session.token}
          />

          <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{subcourses.length === 0 ? (
					<div className="sm:col-span-2 xl:col-span-3 rounded-xl p-6 learn-shell">
						<p className="text-sm text-slate-300">Nincsenek subcourse modulok ehhez a kurzushoz.</p>
					</div>
				) : (
					subcourses.map((subCourse) => <SubCourseItem key={subCourse.id} subCourse={subCourse} />)
				)}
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
