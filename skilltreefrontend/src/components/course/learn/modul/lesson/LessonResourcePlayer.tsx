"use client";

import type Lesson from "@/src/models/Lesson";
import LessonResource from "@/src/models/LessonResource";
import { useMemo, useState } from "react";

export type LessonResourceLike = {
  id: number;
  resource_url: string;
  format_type?: string;
  lessonFromResource?: Lesson;
};


function toAbsoluteAssetUrl(rawValue: unknown, assetBaseUrl?: string): string {
  const raw = String(rawValue ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("http")) return raw;

  const normalizedBase = String(assetBaseUrl ?? "").trim().replace(/\/+$/, "");

  const base =
    normalizedBase ||
    process.env.NEXT_PUBLIC_API_BASE ||
    "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";

  if (raw.startsWith("/")) return `${base}${raw}`;
  return `${base}/${raw}`;
}

export default function LessonResourcePlayer({
  resources,
  assetBaseUrl,
}: {
  resources: LessonResource[];
  assetBaseUrl?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [watchedAtById, setWatchedAtById] = useState<Record<number, string>>({});
  const active = resources[activeIndex];
  const total = resources.length;

  const videoSrc = useMemo(
    () => toAbsoluteAssetUrl(active?.resource_url, assetBaseUrl),
    [active?.resource_url, assetBaseUrl],
  );
  const watchedAt = active ? watchedAtById[active.id] : undefined;

  const canGoNext = activeIndex < total - 1;
console.log("Active resource:", resources);
  return (
    <section className="rounded-2xl border border-white/10 bg-black/15 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Resource</p>
          <p className="mt-1 text-sm text-slate-200">
            {total > 0 ? `${activeIndex + 1} / ${total}` : "0 / 0"}
          </p>
        </div>
        <button
          type="button"
          className="rounded-md px-3 py-1.5 text-sm learn-link"
          onClick={() => {
            if (!canGoNext) return;
            setActiveIndex((i) => Math.min(total - 1, i + 1));
          }}
          disabled={!canGoNext}
          aria-disabled={!canGoNext}
        >
          Next
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-black/20">
        {videoSrc ? (
          <video
            key={active?.id}
            className="aspect-video w-full"
            src={videoSrc}
            controls
            playsInline
            preload="metadata"
            onEnded={() => {
              if (!active) return;
              setWatchedAtById((prev) => ({
                ...prev,
                [active.id]: new Date().toLocaleString("hu-HU"),
              }));
            }}
          />
        ) : (
          <div className="aspect-video w-full grid place-items-center text-sm text-slate-300">
            Nincs videó URL ehhez a resource-hoz.
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-slate-300">
          Végignézve: <span className="text-slate-200">{watchedAt ?? "—"}</span>
        </p>
      </div>
    </section>
  );
}
