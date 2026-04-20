import { GetSession } from '@/src/session/session';
import React from 'react';
import JoinButton from './JoinButton';
import CourseWithCategory from '@/src/models/complex/CourseWithCategory';

/* eslint-disable @next/next/no-img-element */

/*
{
  "user_id": 0,
  "course_id": 0,
  "nickname": "string"
}
*/



export default async function CourseCard({ course }: { course: CourseWithCategory }) {
  const session = await GetSession();

  const formatColor = (color?: string) => {
    if (!color) return "#000000";
    return color.startsWith("#") ? color : `#${color}`;
  };

  const toRgbTriplet = (hexColor: string): string => {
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
  };

  const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";
  console.log(course);


  // 2. Safely extract our values
  const safePrimary = formatColor(course.primary_color);
  const safeSecondary = formatColor(course.secondary_color);
  const primaryRgb = toRgbTriplet(safePrimary);
  const secondaryRgb = toRgbTriplet(safeSecondary);



  const videoUrl = course.preview_video_url;
  const hasValidVideoUrl = (() => {
    if (!videoUrl) return false;
    const trimmed = String(videoUrl).trim();
    if (!trimmed) return false;
    try {
      // Accept absolute URLs only (keeps it predictable).
      const u = new URL(trimmed);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  })();

  return (
    <div
      className="course-card-epic group h-full"
      style={
        {
          "--cc-primary": safePrimary,
          "--cc-secondary": safeSecondary,
          "--cc-primary-rgb": primaryRgb,
          "--cc-secondary-rgb": secondaryRgb,
        } as React.CSSProperties
      }
    >
      <div className="relative z-10 flex h-full flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950/30 backdrop-blur-sm transition-colors duration-300 group-hover:border-emerald-500/40 group-hover:bg-slate-950/40 group-hover:shadow-2xl group-hover:ring-1 group-hover:ring-emerald-500/15">
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-emerald-500/10 via-transparent to-emerald-500/5" />
        </div>

        <div className="relative w-full overflow-hidden">
        <div
          className="relative aspect-video w-full"
          style={{ background: `linear-gradient(120deg, ${safePrimary}, ${safeSecondary})` }}
        >
          
            <img
              src={`https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com/${course.banner_img}`}
              alt={`${course.course_name} banner`}
              className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 ease-out group-hover:scale-[1.08] group-hover:rotate-[0.3deg]"
              loading="lazy"
            />
          

          <div className="absolute inset-0 bg-linear-to-b from-slate-950/10 via-slate-950/70 to-slate-950/95" />
          <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_0%,rgba(255,255,255,0.10),transparent_60%)]" />

          <div className="absolute left-4 top-4 flex items-center gap-3">
            <div
              className="h-14 w-14 overflow-hidden rounded-2xl border border-white/10 shadow-xl ring-1 ring-black/30 transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-translate-y-0.5"
              style={{ background: `linear-gradient(120deg, ${safePrimary}, ${safeSecondary})` }}
            >
              {course.course_logo ? (
                <img
                  src={`https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com/${course.course_logo}`}
                  alt={`${course.course_name} logo`}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-950/25">
                  <span className="text-sm font-extrabold uppercase tracking-wider text-white">
                    {course.course_name.slice(0, 3)}
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-extrabold tracking-tight text-white transition-colors group-hover:text-emerald-200">
                {course.course_name}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-slate-200/80">
                {course.membercount} members
              </p>
            </div>
          </div>
        </div>
      </div>

        <div className="flex flex-1 flex-col gap-4 px-5 pb-5 pt-4">
          <p className="text-sm leading-relaxed text-slate-200/85 line-clamp-3 transition-colors duration-300 group-hover:text-slate-100/90">
            {course.description}
          </p>

          {hasValidVideoUrl ? (
            <div className="w-full overflow-hidden rounded-xl border border-slate-700/60 bg-black/40 shadow-lg ring-1 ring-white/5 transition-transform duration-500 ease-out group-hover:scale-[1.01]">
              <video
                src={String(videoUrl).trim()}
                controls
                preload="metadata"
                className="h-full w-full"
              />
            </div>
          ) : null}

          <div className="mt-auto flex items-center justify-end">
            {session.user != null ? <JoinButton courseId={Number(course.id)} /> : ""}
          </div>
        </div>
      </div>
    </div>
  );
}