"use client";

import type Course from "@/src/models/Course";
import React from "react";

const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";


async function goToCourse(courseId: number, ownerId: number) {
  const res = await fetch(`/api/navigation/select-course`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ course_id: courseId }),
  } );

  if (res.status === 401) {
    window.location.href = "/login";
    return;
  }

  const res2 = await fetch(`/api/navigation/select-courseowner`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ owner_id: ownerId }),
  } );

  if (res2.status === 401) {
    window.location.href = "/login";
    return;
  }

  if (res.ok && res2.ok) {
    window.location.href = `/course?courseId=${encodeURIComponent(String(courseId))}`;
  } else {
    console.error("Failed to select course:", res.statusText, res2.statusText);
  }



}




function formatColor(color?: string) {
  if (!color) return "#000000";
  return color.startsWith("#") ? color : `#${color}`;
}

function toRgbTriplet(hexColor: string): string {
  const raw = String(hexColor ?? "").trim();
  if (!raw) return "16 185 129";
  const hex = raw.startsWith("#") ? raw.slice(1) : raw;
  const normalized =
    hex.length === 3
      ? `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`
      : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return "16 185 129";
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

function getImageUrl(path?: string | null) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${S3_BASE_URL}/${path}`;
}

type Variant = "owned" | "joined";

export default function CourseTile({
  course,
  variant,
}: {
  course?: Course | null;
  variant: Variant;
}) {
  if (!course) return null;

  const safePrimary = formatColor(course.primary_color);
  const safeSecondary = formatColor(course.secondary_color);
  const primaryRgb = toRgbTriplet(safePrimary);
  const secondaryRgb = toRgbTriplet(safeSecondary);
  const logoUrl = getImageUrl(course.course_logo);
  const bannerUrl = getImageUrl(course.banner_img);
  const showLogo = logoUrl.length > 0;
  const showBanner = bannerUrl.length > 0;

  const frameClass =
    variant === "owned"
      ? "from-indigo-500/20 via-slate-900/70 to-rose-500/15"
      : "from-fuchsia-500/15 via-slate-900/70 to-cyan-500/10";

  const ornamentA = variant === "owned" ? "border-indigo-500/20" : "border-fuchsia-500/15";
  const ornamentB = variant === "owned" ? "border-rose-500/20" : "border-cyan-500/15";
  const ornamentC = "border-amber-500/15";
  const ornamentD = variant === "owned" ? "border-indigo-500/15" : "border-fuchsia-500/10";

  const glowLeft = variant === "owned" ? "bg-indigo-500/15" : "bg-fuchsia-500/10";
  const glowRight = variant === "owned" ? "bg-rose-500/10" : "bg-cyan-500/10";

  const label = variant === "owned" ? "Saját kurzus" : "Csatlakoztál";
  
  return (
    <div
      className={
        "course-tile-epic group relative overflow-hidden rounded-3xl bg-linear-to-br p-px " + frameClass
      }
      style={
        {
          "--cc-primary": safePrimary,
          "--cc-secondary": safeSecondary,
          "--cc-primary-rgb": primaryRgb,
          "--cc-secondary-rgb": secondaryRgb,
        } as React.CSSProperties
      }
    >
      <div className="relative rounded-3xl border border-slate-800/70 bg-slate-950/50 backdrop-blur-sm">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-slate-950/0 via-slate-950/0 to-slate-950/40" />

        <div
          className={
            "ct-ornament pointer-events-none absolute left-4 top-4 h-6 w-6 rotate-45 rounded-md bg-slate-950/50 border " +
            ornamentA
          }
        />
        <div
          className={
            "ct-ornament pointer-events-none absolute right-4 top-4 h-6 w-6 rotate-45 rounded-md bg-slate-950/50 border " +
            ornamentB
          }
        />
        <div
          className={
            "ct-ornament pointer-events-none absolute left-4 bottom-4 h-6 w-6 rotate-45 rounded-md bg-slate-950/50 border " +
            ornamentC
          }
        />
        <div
          className={
            "ct-ornament pointer-events-none absolute right-4 bottom-4 h-6 w-6 rotate-45 rounded-md bg-slate-950/50 border " +
            ornamentD
          }
        />

        <div
          className="ct-banner relative h-20 w-full"
          style={{
            background: `linear-gradient(120deg, ${safePrimary}, ${safeSecondary})`,
          }}
        >
          {showBanner ? (
            <div
              className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay"
              style={{ backgroundImage: `url(${bannerUrl})` }}
            />
          ) : null}

          <div className="absolute inset-0 pointer-events-none">
            <div className={"ct-glow absolute -top-10 left-6 h-24 w-24 rounded-full blur-2xl " + glowLeft} />
            <div className={"ct-glow absolute -top-10 right-6 h-24 w-24 rounded-full blur-2xl " + glowRight} />
          </div>
        </div>

        <div className="ct-logo absolute top-10 left-6 w-16 h-16 rounded-2xl bg-slate-900 border-4 border-slate-950 flex items-center justify-center overflow-hidden shadow-lg transition-transform">
          {showLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={`${course.course_name} logo`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-xl font-bold text-white uppercase text-center leading-tight">
              {course.course_name}
            </span>
          )}
        </div>

        <div className="relative px-6 pt-12 pb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">{label}</p>
              <h3 className="mt-1 truncate text-lg font-semibold text-slate-100 transition-colors group-hover:text-slate-50">
                {course.course_name}
              </h3>
            </div>

            <div className="shrink-0 rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-right">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Tagok</p>
              <p className="text-sm font-semibold text-slate-100">
                {course.membercount}
              </p>
            </div>
          </div>

          <p className="mt-3 line-clamp-3 text-sm text-slate-300/90">{course.description}</p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Ár</p>
              <p className="mt-1 text-sm font-semibold text-slate-100">
                {course.price}
                <span className="ml-1 text-xs text-slate-400">
                  /{course.pay_interval === "month" ? "mo" : "yr"}
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Max szint</p>
              <p className="mt-1 text-sm font-semibold text-slate-100">{course.max_level}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Kategória</p>
              <p className="mt-1 text-sm font-semibold text-slate-100">{course.category_id}</p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              onClick={async () => await goToCourse(Number(course.id), Number(course.owner_id))}
              className="ct-action rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:bg-slate-900/70 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              Tanulás
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
