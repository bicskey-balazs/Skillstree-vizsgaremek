import type Course from "@/src/models/Course";
import { GetSession } from "@/src/session/session";
import { headers } from "next/headers";
import React from "react";
import CourseTile from "@/src/components/home/CourseTile";

function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.owner_id === "number" &&
    typeof v.course_name === "string" &&
    typeof v.description === "string" &&
    typeof v.membercount === "number" &&
    typeof v.max_level === "number" &&
    typeof v.price === "number" &&
    typeof v.pay_interval === "string"
  );
}

function coursesFromJson(json: unknown): Course[] {
  const arr: unknown[] = Array.isArray(json)
    ? json
    : json && typeof json === "object" && !Array.isArray(json)
      ? (Array.isArray((json as Record<string, unknown>).data)
          ? ((json as Record<string, unknown>).data as unknown[])
          : [])
      : [];

  return arr.filter(isCourse);
}

export default async function MyCourses() {
  const session = await GetSession();
  const userId = session.user?.id;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";

  let myCourses: Course[] = [];
  let errorMessage = "";

  if (!host) {
    errorMessage = "A host fejléc nem elérhető.";
  } else if (!userId) {
    errorMessage = "Jelentkezz be a saját kurzusaid megtekintéséhez.";
  } else {
    try {
      const baseUrl = `${proto}://${host}`;
      const res = await fetch(`${baseUrl}/api/courses`, {
        cache: "no-store",
        headers: {
          accept: "application/json",
        },
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }

      const json = await res.json().catch(() => null);
      const all = coursesFromJson(json);
      myCourses = all.filter((c) => c.owner_id === userId);
    } catch (err) {
      console.error("Failed to load my courses:", err);
      errorMessage = err instanceof Error ? err.message : "Ismeretlen hiba történt.";
      myCourses = [];
    }
  }

  
  return (
    <section className="relative w-full bg-slate-950 pt-14 pb-20 px-4 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <div className="absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="absolute -bottom-24 left-16 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-semibold text-slate-100">Saját kurzusok</h2>
            <span id="my-courses"></span>
            <p className="mt-1 text-sm text-slate-400">
              A saját, általad létrehozott kurzusaid.
            </p>
          </div>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 text-sm text-slate-300">
            {errorMessage}
          </div>
        ) : myCourses.length === 0 ? (
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 text-sm text-slate-300">
            Még nincs saját kurzusod.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myCourses.map((course) => (
              <CourseTile key={course.id} course={course} variant="owned" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
