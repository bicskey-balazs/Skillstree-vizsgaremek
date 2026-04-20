"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type KeyboardEvent } from "react";
import type Lesson from "@/src/models/Lesson";

export default function LessonItem({ lesson, index }: { lesson: Lesson; index: number }) {
  const router = useRouter();
  const [pendingLessonId, setPendingLessonId] = useState<number | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);

  useEffect(() => {
    if (pendingLessonId == null) return;

    let isActive = true;

    fetch("/api/navigation/select-lesson", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ lessonId: pendingLessonId }),
    })
      .then((res) => {
        if (!isActive) return;

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        router.push("/course/learn/modul/lesson");
        router.refresh();
      })
      .catch(() => {
        if (!isActive) return;
        router.push("/course/learn/modul/lesson");
        router.refresh();
      })
      .finally(() => {
        if (!isActive) return;
        setIsSelecting(false);
        setPendingLessonId(null);
      });

    return () => {
      isActive = false;
    };
  }, [pendingLessonId, router]);

  const lessonNumber =
    (typeof lesson.index === "number" && Number.isFinite(lesson.index) ? lesson.index : index) + 1;

  const startSelect = () => {
    if (isSelecting) return;
    setIsSelecting(true);
    setPendingLessonId(lesson.id);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      startSelect();
    }
  };

  return (
    <article
      className="rounded-lg p-4 learn-lesson-card"
      role="button"
      tabIndex={0}
      aria-disabled={isSelecting}
      onClick={startSelect}
      onKeyDown={onKeyDown}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-300">
            {lessonNumber}
          </span>
          <h2 className="text-base font-semibold text-white">{lesson.name}</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-200">XP: {lesson.xp}</span>
          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-200">Lesson ID: {lesson.id}</span>
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-300">{lesson.description}</p>
    </article>
  );
}
