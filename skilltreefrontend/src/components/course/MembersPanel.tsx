"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import type User from "@/src/models/User";
import { useRouter } from "next/navigation";

const S3_BASE_URL = "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";

function getImageUrl(path?: string | null) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${S3_BASE_URL}/${path}`;
}

type PopoutState = {
  member: User;
  anchorRect: DOMRect;
} | null;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function MembersPanel({
  members,
  viewerId,
  ownerId,
  courseId,
  token,
}: {
  members: User[];
  viewerId?: number;
  ownerId?: number;
  courseId?: number;
  token?: string;
}) {
  const router = useRouter();
  const [popout, setPopout] = useState<PopoutState>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number } | null>(null);
  const [kickState, setKickState] = useState<{ saving: boolean; error: string | null }>(
    { saving: false, error: null },
  );

  const amIin = useMemo(() => {
    if (!viewerId) return false;
    return members.some((m) => m.id === viewerId);
  }, [members, viewerId]);

  useEffect(() => {
    if (!viewerId || !courseId) return;
    // Avoid kicking user out while members list is empty/unknown.
    if (members.length === 0) return;
    if (!amIin) {
      router.push("/");
      router.refresh();
    }
  }, [amIin, courseId, members.length, router, viewerId]);

  const close = useCallback(() => setPopout(null), []);

  useEffect(() => {
    if (!popout) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [popout, close]);

  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const hasPopout = Boolean(popout);

  const popoutLayout = useMemo(() => {
    if (!popout) return null;

    const width = 320;
    const height = 280;
    const gap = 12;

    const viewportW = viewport?.w ?? 1024;
    const viewportH = viewport?.h ?? 768;

    const preferLeft = popout.anchorRect.left - width - gap;
    const preferRight = popout.anchorRect.right + gap;

    const canLeft = preferLeft >= 8;
    const left = canLeft ? preferLeft : clamp(preferRight, 8, viewportW - width - 8);

    const top = clamp(popout.anchorRect.top - 24, 8, viewportH - height - 8);

    return {
      left,
      top,
      width,
    };
  }, [popout, viewport]);

  const canKick = Boolean(
    viewerId && ownerId && viewerId === ownerId && courseId && popout?.member?.id && popout.member.id !== ownerId,
  );

  async function kickUser(targetUserId: number) {
    if (!courseId) return;
    if (kickState.saving) return;

    setKickState({ saving: true, error: null });
    try {
      const res = await fetch(`/api/user_course_profiles/${targetUserId}/${courseId}`, {
        method: "DELETE",
        headers: {
          accept: "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        setKickState({ saving: false, error: txt || `Kick failed (HTTP ${res.status}).` });
        if(res.status === 404){
          setKickState({ saving: false, error: "A felhasználó már nem tagja a kurzusnak!" });
        }
        return;
      }

      close();
      router.refresh();
      setKickState({ saving: false, error: null });
    } catch (e) {
      setKickState({ saving: false, error: e instanceof Error ? e.message : "Ismeretlen hiba." });
    }
  }
  return (
    <>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">
        Members - {members.length}
      </p>

      <ul className="space-y-1.5">
        {members.map((member, idx) => {
          const profileSrc = getImageUrl(member.profile_picture);
          return (
            <li key={member.id || idx}>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-slate-200 hover:bg-white/8"
                onClick={(e) => {
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  setPopout({ member, anchorRect: rect });
                }}
              >
                {profileSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profileSrc}
                    alt={`${member.name} profilképe`}
                    className="h-7 w-7 shrink-0 rounded-full object-cover border border-slate-700"
                  />
                ) : (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full course-accent-dot" />
                )}
                

                <span className="min-w-0 flex-1 truncate">{member.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {hasPopout && popout && popoutLayout ? (
        <div
          className="fixed inset-0 z-80"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div
            className="fixed rounded-xl border border-slate-700 shadow-[0_24px_55px_rgba(0,0,0,0.45)] course-chat-popout course-chat-divider"
            style={{ left: popoutLayout.left, top: popoutLayout.top, width: popoutLayout.width }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="h-14 rounded-t-xl course-chat-popout-head" />

            <div className="relative -mt-8 px-4 pb-4">
              <div className="flex items-end gap-3">
                {getImageUrl(popout.member.profile_picture) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getImageUrl(popout.member.profile_picture)}
                    alt={`${popout.member.name} profilképe`}
                    className="h-16 w-16 shrink-0 rounded-full object-cover border-4 border-[#1e1f22]"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-[#1e1f22] text-lg font-bold course-accent-avatar">
                    {popout.member.name?.slice(0, 1) || "?"}
                  </div>
                )}

                <div className="min-w-0 pb-1">
                  <p className="truncate text-base font-semibold text-slate-100">{popout.member.name}</p>
                  <p className="text-xs text-slate-400">{popout.member.email}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 rounded-lg border border-slate-700 p-3 course-chat-popout-card course-chat-divider">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">Role</p>
                  <p className="text-xs font-semibold text-slate-200">{popout.member.role}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">User ID</p>
                  <p className="text-xs font-semibold text-slate-200">{popout.member.id}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">Admin</p>
                  <p className="text-xs font-semibold text-slate-200">{popout.member.isadmin ? "igen" : "nem"}</p>
                </div>

                {canKick ? (
                  <div className="pt-2">
                    {kickState.error ? <p className="mb-2 text-xs text-red-300">{kickState.error}</p> : null}

                    <button
                      type="button"
                      className="w-full course-chat-kick-btn"
                      disabled={kickState.saving}
                      onClick={() => kickUser(popout.member.id)}
                    >
                      <span className="course-chat-kick-btn__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 17h.01" />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10.3 3.6l-8.5 15A2 2 0 003.5 21h17a2 2 0 001.7-3l-8.5-15a2 2 0 00-3.4 0z"
                          />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="course-chat-kick-btn__kicker">Owner action</span>
                        <span className="course-chat-kick-btn__title">
                          {kickState.saving ? "Kicking..." : "Kick"}
                        </span>
                      </span>
                      <span className="course-chat-kick-btn__chev" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
