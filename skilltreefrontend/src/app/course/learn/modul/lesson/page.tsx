import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { GetSession } from "@/src/session/session";
import type Lesson from "@/src/models/Lesson";
import LessonResourcePlayer from "@/src/components/course/learn/modul/lesson/LessonResourcePlayer";
import ResourceWithLesson from "@/src/models/complex/ResourceWithLesson";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getBaseUrl() {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    const proto = h.get("x-forwarded-proto") ?? "http";
    return `${proto}://${host}`;
}

function asRecord(payload: unknown): Record<string, unknown> | null {
    if (!payload || typeof payload !== "object") return null;
    return payload as Record<string, unknown>;
}

function normalizeLessonPayload(payload: unknown): Lesson | undefined {
    if (Array.isArray(payload)) {
        const first = payload[0];
        return first && typeof first === "object" ? (first as Lesson) : undefined;
    }

    const obj = asRecord(payload);
    if (!obj) return undefined;

    const candidate = obj.data ?? obj.lesson ?? payload;
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
        return candidate as Lesson;
    }

    if (Array.isArray(candidate)) {
        const first = candidate[0];
        return first && typeof first === "object" ? (first as Lesson) : undefined;
    }

    return undefined;
}


export default async function LessonPage() {
    const session = await GetSession();
    if (!session.user || !session.token || !session.activelessonid) {
        redirect("/login");
    }

    const assetBaseUrl = (() => {
        const publicBase = String(process.env.NEXT_PUBLIC_API_BASE ?? "")
            .trim()
            .replace(/\/+$/, "");
        if (publicBase) return publicBase;

        const laravelBase = String(process.env.LARAVEL_API_URL ?? "")
            .trim()
            .replace(/\/+$/, "");
        if (laravelBase) return laravelBase.replace(/\/api$/i, "");

        return "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";
    })();

    const activeLessonId = session.activelessonid;
    const baseUrl = await getBaseUrl();

    const lessonRes = await fetch(`${baseUrl}/api/lessons/${activeLessonId}`, {
        method: "GET",
        cache: "no-store",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
        },
    });

    if (lessonRes.status === 401) redirect("/login");
    if (!lessonRes.ok) {
        return (
            <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl rounded-2xl p-6 learn-shell">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Lesson</p>
                    <h1 className="mt-2 text-2xl font-bold text-white">Nem sikerült betölteni a leckét</h1>
                    <p className="mt-3 text-sm text-slate-300">HTTP {lessonRes.status}</p>
                    <Link href="/course/learn/modul" className="mt-6 inline-flex rounded-md px-3 py-1.5 text-sm learn-link">
                        Back to Lessons
                    </Link>
                </div>
            </main>
        );
    }

    const lessonPayload: unknown = await lessonRes.json();
    const lesson = normalizeLessonPayload(lessonPayload);

    if (!lesson) {
        return (
            <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl rounded-2xl p-6 learn-shell">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Lesson</p>
                    <h1 className="mt-2 text-2xl font-bold text-white">Lecke nem található</h1>
                    <Link href="/course/learn/modul" className="mt-6 inline-flex rounded-md px-3 py-1.5 text-sm learn-link">
                        Back to Lessons
                    </Link>
                </div>
            </main>
        );
    }

    const resourcesRes = await fetch(`${baseUrl}/api/lessons/${activeLessonId}/lesson_resources`, {
        method: "GET",
        cache: "no-store",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
        },
    });

    if (resourcesRes.status === 401) redirect("/login");

    if(!resourcesRes.ok) {
        console.error(`Failed to fetch lesson resources: HTTP ${resourcesRes.status}`);
    }else {
    }
    const resourcesPayload: ResourceWithLesson = await resourcesRes.json();
    const resources = resourcesPayload.lessonresources;

    return (
        <main className="min-h-screen learn-epic-bg px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
                <div className="rounded-2xl p-6 learn-shell">
                    <header className="relative overflow-hidden rounded-xl border border-white/10 bg-black/15 p-4">
                        <div
                            className="absolute inset-0 bg-linear-to-r from-black/65 via-black/25 to-black/65"
                            aria-hidden="true"
                        />
                        <div className="relative flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Lesson</p>
                                <h1 className="mt-2 text-2xl font-bold text-white">{lesson.name}</h1>
                                <p className="mt-2 text-sm text-slate-300">Lesson ID: {lesson.id}</p>
                            </div>
                            <div className="flex gap-2">
                                <Link href="/course/learn/modul" className="rounded-md px-3 py-1.5 text-sm learn-link">
                                    Back to Lessons
                                </Link>
                            </div>
                        </div>
                    </header>

                    <div className="mt-5 learn-headerline" />

                    {resourcesRes.ok ?(
                        <LessonResourcePlayer resources={resources} assetBaseUrl={assetBaseUrl} />
                    ) : (
                        <section className="rounded-2xl border border-white/10 bg-black/15 p-6">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Resources</p>
                            <h2 className="mt-2 text-xl font-bold text-white">Nincs resource ehhez a leckéhez</h2>
                            <p className="mt-2 text-sm text-slate-300">
                                {resourcesRes.ok ? "Még nem lett hozzáadva videó." : `HTTP ${resourcesRes.status}`}
                            </p>
                        </section>
                    )}

                    <section className="mt-6 rounded-2xl border border-white/10 bg-black/15 p-6">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Description</p>
                        <p className="mt-3 text-sm text-slate-200 whitespace-pre-wrap">{lesson.description}</p>
                    </section>
                </div>
            </div>
        </main>
    );
}
