"use client";

import type TextChannel from "@/src/models/TextChannel";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import TextChannelItem from "./TextChannelItem";

export default function TextChannelSection({
  channels,
  activeTextChannelId,
  courseId,
  ownerId,
  userId,
  token,
}: {
  channels: TextChannel[];
  activeTextChannelId: number | undefined;
  courseId: number | undefined; 
  ownerId: number | undefined; 
  userId: number | undefined ;
  token: string | undefined;
}) {
  const router = useRouter();
  const resolvedCourseId = useMemo(() => {
    if (typeof courseId === "number" && Number.isFinite(courseId) && courseId > 0) return courseId;
    if (channels.length > 0 && typeof channels[0]?.course_id === "number") return channels[0].course_id;
    return null;
  }, [courseId, channels]);

  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [channelName, setChannelName] = useState("");
  const [restrictions, setRestrictions] = useState("");
  const [unlockLessonId, setUnlockLessonId] = useState("0");
console.log("TextChannelSection render", { courseId, resolvedCourseId, channels, token, ownerId, userId });
  async function createChannel() {
    if (!resolvedCourseId) {
      setError("Nincs aktív kurzus azonosító.");
      return;
    }

    const name = channelName.trim();
    if (!name) {
      setError("A channel név kötelező.");
      return;
    }

    const unlock = Number(unlockLessonId);
    if (!Number.isFinite(unlock) || unlock < 0) {
      setError("Az unlock_lesson_id csak 0 vagy pozitív szám lehet.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      
      const res = await fetch(`/api/text_channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json",
          authorization: `Bearer ${token ?? ""}`,
         },
        body: JSON.stringify({
          course_id: resolvedCourseId,
          unlock_lesson_id: unlock,
          channel_name: name,
          restrictions: restrictions.trim(),
        }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        setError(txt || `Nem sikerült létrehozni (HTTP ${res.status}).`);
        return;
      }

      setChannelName("");
      setRestrictions("");
      setUnlockLessonId("0");
      setIsOpen(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 px-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">Text channels</span>
{(ownerId == userId) && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setIsOpen((v) => !v);
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/20 text-sm font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Add text channel"
        >
          +
        </button>
        )}
      </div>
      {isOpen ? (
        <div className="mb-3 rounded-lg border border-white/10 bg-black/20 p-2">
          <div className="grid gap-2">
            <input
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="channel_name"
              className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
                placeholder="restrictions"
                className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
              />
              <input
                value={unlockLessonId}
                onChange={(e) => setUnlockLessonId(e.target.value)}
                placeholder="unlock_lesson_id"
                inputMode="numeric"
                className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
              />
            </div>

            {error ? <p className="text-xs text-red-300">{error}</p> : null}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setError(null);
                }}
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-white/75 hover:text-white"
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={createChannel}
                className="rounded-md px-3 py-1.5 text-xs font-semibold course-accent-button disabled:opacity-60"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <nav className="space-y-1">
        {channels.map((channel) => (
          <TextChannelItem
            key={channel.id}
            channel={channel}
            isActive={channel.id === activeTextChannelId}
          />
        ))}
      </nav>
    </div>
  )
}
