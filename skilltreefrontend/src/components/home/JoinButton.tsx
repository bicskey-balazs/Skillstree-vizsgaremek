"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function JoinButton({ courseId }: { courseId: number }) {
  const router = useRouter();
  const [isJoining, setIsJoining] = useState(false);
  const [feedback, setFeedback] = useState<string>("");

  const clearFeedbackSoon = () => {
    // diszkrét jelzés: pár mp után eltűnik
    window.setTimeout(() => setFeedback(""), 2500);
  };

  const onJoin = async () => {
    if (!Number.isFinite(courseId) || courseId <= 0) return;

    setIsJoining(true);
    setFeedback("");
    try {
      const formData = new FormData();
      formData.set("SID", String(courseId));

      const res = await fetch(`/api/join/${courseId}`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (process.env.NODE_ENV === "development") {
        const updated = res.headers.get("x-membercount-updated");
        const dbg = res.headers.get("x-membercount-debug");
        console.info(`[join] status=${res.status} x-membercount-updated=${updated} x-membercount-debug=${dbg ?? ""}`);
      }

      // 200/201: join ok
      if (res.ok) {
        router.refresh();
        return;
      }

      // 409: már tag
      if (res.status === 409) {
        setFeedback("Már tagja vagy.");
        clearFeedbackSoon();
        router.refresh();
        return;
      }

      // 401: nincs bejelentkezve
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const text = await res.text().catch(() => "");
      if(res.status === 500){
        setFeedback("Már tag vagy");
        return;
      }
    } catch (e) {
      console.error("Join request error:", e);
      setFeedback("A csatlakozás sikertelen.");
      clearFeedbackSoon();
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={isJoining}
        onClick={onJoin}
        className="text-xs font-bold text-white bg-slate-700/50 hover:bg-emerald-600 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isJoining ? "Csatlakozás…" : feedback ? "Már tag vagy" : "Csatlakozás"}
      </button>
    </div>
  );
}
