"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  userId?: number;
  courseId?: number;
  token?: string;
};

export default function LeaveCourseButton({ userId, courseId, token }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (!userId || !courseId) return null;

  const leave = async () => {
    if (busy) return;
    setBusy(true);

    try {
      const res = await fetch(`/api/user_course_profiles/${userId}/${courseId}`, {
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
        setBusy(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={leave}
      disabled={busy}
      className="inline-flex items-center rounded-md border border-white/12 bg-black/20 px-2.5 py-1 text-xs font-semibold text-white/80 transition-colors hover:bg-black/30 disabled:opacity-60"
    >
      {busy ? "Leaving..." : "Leave"}
    </button>
  );
}
