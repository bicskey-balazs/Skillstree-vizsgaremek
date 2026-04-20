import Link from "next/link";
import TextChannelSection from "./TextChannelSection";
import MessagesSection from "./MessagesSection";
import type TextChannel from "@/src/models/TextChannel";
import type User from "@/src/models/User";
import MembersPanel from "./MembersPanel";
import InputMessage from "./InputMessage";
import LeaveCourseButton from "./LeaveCourseButton";
import { GetSession } from "@/src/session/session";
import type { CSSProperties } from "react";





interface DiscordChatSectionProps {
  courseId?: number;
  courseName: string;
  memberCount: number;
  primaryColor: string;
  secondaryColor: string;
  bannerImageUrl?: string;
  courseLogoUrl?: string;
  designImageUrl?: string;
  fullScreen?: boolean;
  channels: TextChannel[];
  
  members: User[];
}



function hexToRgbTriplet(input: string): string | null {
  const raw = input.trim();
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
  const parts = triplet.trim().split(/\s+/).map((p) => Number(p));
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



export default async function DiscordChatSection({
  courseId,
  courseName,
  memberCount,
  primaryColor,
  secondaryColor,
  bannerImageUrl,
  courseLogoUrl,
  designImageUrl,
  fullScreen = true,
  channels,
  
  members,
}: DiscordChatSectionProps) {
  const primaryRawRgb = hexToRgbTriplet(primaryColor) ?? "16 185 129";
  const secondaryRawRgb = hexToRgbTriplet(secondaryColor) ?? "34 197 94";
  const primaryInkRgb = ensureInkTriplet(primaryRawRgb);
  const secondaryInkRgb = ensureInkTriplet(secondaryRawRgb);

  const primaryInkCss = `rgb(${primaryInkRgb.split(" ").join(", ")})`;

  const bannerUrl = (bannerImageUrl ?? "").trim();
  const hasBannerImage = bannerUrl.length > 0;

  const logoUrl = (courseLogoUrl ?? "").trim();
  const hasLogo = logoUrl.length > 0;

  const designUrl = (designImageUrl ?? "").trim();
  const hasDesign = designUrl.length > 0;

  const topbarBackgroundImage = hasBannerImage
    ? `linear-gradient(90deg, rgb(var(--cc-primary-rgb) / 0.36), rgb(var(--cc-secondary-rgb) / 0.24)), radial-gradient(700px 220px at 20% 20%, rgb(var(--cc-primary-rgb) / 0.36), transparent 60%), radial-gradient(700px 240px at 85% 15%, rgb(var(--cc-secondary-rgb) / 0.28), transparent 62%), url(${bannerUrl})`
    : `linear-gradient(90deg, rgb(var(--cc-primary-rgb) / 0.55), rgb(var(--cc-secondary-rgb) / 0.40)), radial-gradient(700px 220px at 20% 20%, rgb(var(--cc-primary-rgb) / 0.38), transparent 60%), radial-gradient(700px 240px at 85% 15%, rgb(var(--cc-secondary-rgb) / 0.30), transparent 62%)`;

  type AccentVars = Record<
    "--cc-primary-rgb" | "--cc-secondary-rgb" | "--cc-primary-ink-rgb" | "--cc-secondary-ink-rgb",
    string
  >;

  const accentVars: CSSProperties & AccentVars = {
    "--cc-primary-rgb": primaryRawRgb,
    "--cc-secondary-rgb": secondaryRawRgb,
    "--cc-primary-ink-rgb": primaryInkRgb,
    "--cc-secondary-ink-rgb": secondaryInkRgb,
  };

  let isSetChannel: boolean = false;
  const session = await GetSession();
  const isOwner = Boolean(session.user?.id && session.activecourseownerid && session.user.id === session.activecourseownerid);
    if (!session.activetextchannelid) {
       isSetChannel = false;
    }else{
             isSetChannel = true;

    }

  const activeChannel =
    typeof session.activetextchannelid === "number"
      ? channels.find((c) => c.id === session.activetextchannelid) ?? null
      : null;
  const activeChannelName = activeChannel?.channel_name ?? channels[0]?.channel_name ?? "general";
  return (
    <section
      className={fullScreen ? "fixed inset-0 z-60 h-screen w-screen overflow-hidden course-chat-bg" : "px-4 pb-20 pt-6 sm:px-6 lg:px-8"}
      style={accentVars}
    >
      <div className={fullScreen ? "h-full w-full flex flex-col" : "mx-auto w-full max-w-7xl"}>
        {fullScreen ? (
          <div className="relative h-16 w-full border-b border-slate-700 course-chat-divider course-chat-topbar">
            <div
              className="absolute inset-0 bg-center bg-cover course-chat-topbar-media"
              style={{
                backgroundImage: topbarBackgroundImage,
                backgroundPosition: "center",
                backgroundSize: hasBannerImage ? "cover" : "auto",
                backgroundRepeat: "no-repeat",
              }}
            />

            <div className="absolute inset-0 course-chat-topbar-aurora" />
            <div className="absolute inset-0 course-chat-topbar-shimmer" />
            <div className="absolute inset-0 course-chat-topbar-noise" />
            <div className="absolute inset-0 bg-linear-to-b from-black/25 via-black/20 to-black/75" />

            <div className="relative z-10 flex h-full items-center justify-between px-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                {hasLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`${logoUrl}`}
                    alt={`${courseName} logo`}
                    className="course-chat-topbar-logo"
                    
                   
                  />
                ) : null}

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">Course</p>
                  <p className="truncate text-sm font-semibold text-white">{courseName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold course-accent-pill">
                  <span className="h-2 w-2 rounded-full course-accent-dot" />
                  <span className="text-white/90">{memberCount.toLocaleString()} members</span>
                </span>
                <span className="inline-flex items-center rounded-md border border-white/12 bg-black/20 px-2.5 py-1 text-xs font-semibold text-white/80">
                  #{activeChannelName}
                </span>

                {!isOwner ? (
                  <LeaveCourseButton
                    userId={session.user?.id}
                    courseId={courseId}
                    token={session.token}
                  />
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {fullScreen ? null : (
          <div className="mb-6 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Community Hub
                </p>
                <h2 className="text-2xl font-bold text-white sm:text-3xl">Live Team Chat</h2>
              </div>
              <span className="rounded-full px-3 py-1 text-xs font-medium course-accent-pill course-accent-text">
                {memberCount.toLocaleString()} members
              </span>
            </div>
        )}

        <div
          className={`grid overflow-hidden course-chat-shell  lg:grid-cols-[240px_minmax(0,1fr)_220px] ${
            fullScreen
              ? "flex-1 min-h-0 border-0 rounded-none"
              : "rounded-2xl border border-slate-700/80 shadow-[0_24px_55px_rgba(0,0,0,0.45)]"
          }`}
        >
          <aside className="border-b border-slate-700 course-chat-sidebar p-4 lg:border-b-0 lg:border-r course-chat-divider">
            {fullScreen && (
              <Link href="/course/learn" className="mb-4 block rounded-lg p-3.5 transition-colors course-accent-card">
                <div className="flex items-start gap-2.5">
                  <div className="rounded-md p-2 shrink-0 course-accent-iconbg">
                    <svg
                      className="h-4 w-4 course-accent-text"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C6.5 6.253 2 10.998 2 17s4.5 10.747 10 10.747c5.5 0 10-4.998 10-10.747S17.5 6.253 12 6.253z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v3m0 0L9 4m3 2l3-2M3 12h3m15 0h-3" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] course-accent-text">Learning</p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-200">
                      Subcourses & Lessons
                    </p>
                  </div>
                </div>
              </Link>
            )}

            {fullScreen && (
              <div className="mb-4 rounded-lg border border-slate-600 p-3.5 course-chat-card course-chat-divider">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Active Session</p>
                <div
                  className="mt-2.5 rounded-md px-2.5 py-2 text-sm font-semibold text-white course-accent-session"
                >
                  {courseName}
                </div>
                <p className="mt-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full course-accent-dot" />
                    {members.length} members
                  </span>
                </p>
              </div>
            )}

            {!fullScreen && (
              <div
                className="mb-3 rounded-md px-3 py-2 text-sm font-semibold text-white"
                style={{ background: `linear-gradient(120deg, ${primaryColor}, ${secondaryColor})` }}
              >
                {courseName}
              </div>
            )}

           
            <TextChannelSection
              channels={channels}
              activeTextChannelId={session.activetextchannelid}
              courseId={courseId}
              ownerId={session.activecourseownerid}
              userId={session.user?.id}
              token={session.token}
            />

            {!fullScreen && (
              <div className="mt-4 rounded-lg p-3.5 course-accent-panel">
                <div className="flex items-start gap-2.5">
                  <div className="rounded-md p-2 shrink-0 course-accent-iconbg">
                    <svg
                      className="h-4 w-4 course-accent-text"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C6.5 6.253 2 10.998 2 17s4.5 10.747 10 10.747c5.5 0 10-4.998 10-10.747S17.5 6.253 12 6.253z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v3m0 0L9 4m3 2l3-2M3 12h3m15 0h-3" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] course-accent-text">Learning Path</p>
                    <p className="mt-1 text-xs leading-snug text-slate-200">
                      Subcourse modulok es lessonok
                    </p>
                  </div>
                </div>
                <Link
                  href="/course/learn"
                  className="mt-2.5 inline-flex w-full items-center justify-center rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors course-accent-button"
                >
                  Open Learn
                </Link>
              </div>
            )}
          </aside>

          <div className="flex min-h-0 flex-col course-chat-main ">
            <header className="flex items-center justify-between border-b border-slate-700 px-4 py-3 sm:px-5 course-chat-divider">
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-slate-500">#</span>
                <h3 className="font-semibold text-white">{activeChannelName}</h3>
              </div>
             
            </header>

            <MessagesSection
              activetextchannelid={session.activetextchannelid}
              viewerId={session.user?.id}
              ownerId={session.activecourseownerid}
              courseId={courseId}
              token={session.token}
            />

            <div className="border-t border-slate-700 px-4 pb-4 pt-3 sm:px-5 course-chat-divider">
              <InputMessage primaryColor={primaryInkCss} isSelectedChannel={isSetChannel} />
            </div>
          </div>

          <aside className="hidden border-l border-slate-700 course-chat-members p-4 lg:block course-chat-divider">
            <div className="flex h-full flex-col gap-3">
              <div className="min-h-0 flex-1">
                <MembersPanel
                  members={members}
                  viewerId={session.user?.id}
                  ownerId={session.activecourseownerid}
                  courseId={courseId}
                  token={session.token}
                />
              </div>

              <div className="course-chat-home-artwrap">
                {hasDesign ? (
                  <div
                    className="course-chat-home-art"
                    style={{
                      backgroundImage: `radial-gradient(460px 220px at 16% 30%, rgb(var(--cc-primary-rgb) / 0.20), transparent 62%), radial-gradient(460px 220px at 88% 24%, rgb(var(--cc-secondary-rgb) / 0.16), transparent 64%), url(${designUrl})`,
                    }}
                    aria-hidden="true"
                  />
                ) : null}

                <Link href="/" className="course-chat-home-cta">
                  <span className="course-chat-home-cta__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M3 10.5L12 3l9 7.5M5 9.8V21h14V9.8"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M9.5 21v-7.2a2.5 2.5 0 015 0V21"
                      />
                    </svg>
                  </span>

                  <span className="min-w-0">
                    <span className="course-chat-home-cta__kicker">Back to</span>
                    <span className="course-chat-home-cta__title">Home</span>
                  </span>

                  <span className="course-chat-home-cta__chev" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}