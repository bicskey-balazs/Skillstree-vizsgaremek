"use client";

import React, { useState } from "react";
import type Subcourse from "@/src/models/Subcourse";
import { useRouter } from "next/navigation";

export default function SubCourseItem({ subCourse }: { subCourse: Subcourse }) {
  const router = useRouter();
  const [isSelecting, setIsSelecting] = useState(false);

  const moduleNumber = Number.isFinite(subCourse.index) ? subCourse.index + 1 : undefined;

  const displayName =
    subCourse.name && subCourse.name.includes("-")
      ? subCourse.name
        .split("-")
        .filter(Boolean)
        .map((p) => p.slice(0, 1).toUpperCase() + p.slice(1))
        .join(" ")
      : subCourse.name;

  const imageUrl = (() => {
    const raw = String(subCourse.image_url ?? "").trim();
    if (!raw) return "";
    if (raw.startsWith("http")) return raw;
    const base = process.env.NEXT_PUBLIC_API_BASE ||"https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";
    if (!base) return raw;
    if (raw.startsWith("/")) return `${base}${raw}`;
    return `${base}/${raw}`;
  })();

  return (
    <article
        key={subCourse.id}
        className="group relative overflow-hidden rounded-2xl learn-module-card"
      >
        <div className="relative h-28 learn-module-banner">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-500 ease-out will-change-transform group-hover:scale-[1.03] group-hover:opacity-45"
              loading="lazy"
              decoding="async"
            />
          ) : null}
          <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
          <div className="absolute left-4 top-4 inline-flex items-center gap-2">
            {typeof moduleNumber === "number" ? (
              <span className="rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[11px] font-semibold text-slate-200">
                Module {moduleNumber}
              </span>
            ) : null}
            <span className="rounded-md px-2 py-1 text-[11px] font-semibold learn-badge">
              #{subCourse.id}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white line-clamp-1">{displayName || "Subcourse"}</h2>
            <p className="text-sm text-slate-300 line-clamp-2">
              Unlock lesson: <span className="text-slate-200">{subCourse.unlock_lesson_id}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-200">
              Course <span className="text-slate-100">#{subCourse.course_id}</span>
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-200">
              Index <span className="text-slate-100">{subCourse.index}</span>
            </span>
          </div>

          <button
            type="button"
            disabled={isSelecting}
            className="inline-flex w-full items-center justify-center rounded-md px-3 py-2 text-sm font-semibold learn-primary-button learn-openlessons focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/15 disabled:opacity-60"
            onClick={async () => {
              if (isSelecting) return;
              setIsSelecting(true);
              try {
                const res = await fetch("/api/navigation/select-subcourse", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ subcourseId: subCourse.id }),
                });

                if (res.status === 401) {
                  window.location.href = "/login";
                  return;
                }

                if (res.ok) {
                  router.push("/course/learn/modul");
                  router.refresh();
                }
              } finally {
                setIsSelecting(false);
              }
            }}
          >
            Open Lessons
          </button>
        </div>
      </article>
  )
}
