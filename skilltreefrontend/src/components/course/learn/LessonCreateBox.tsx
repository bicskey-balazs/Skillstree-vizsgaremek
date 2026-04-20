"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import LessonVideoUploader from "./LessonVideoUploader";

export default function LessonCreateBox({
  subcourseId,
  ownerId,
  userId,
  token,
}: {
  subcourseId: number | undefined;
  ownerId: number | undefined;
  userId: number | undefined;
  token: string | undefined;
}) {
  const router = useRouter();
  const canCreate = useMemo(() => Boolean(ownerId && userId && ownerId === userId), [ownerId, userId]);

  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [xp, setXp] = useState("0");

  // Optional lesson resource fields (not required)
  const [resourceUrl, setResourceUrl] = useState("");

  const extractCreatedLessonId = (payload: unknown): number | null => {
    if (!payload || typeof payload !== "object") return null;
    const obj = payload as Record<string, unknown>;

    const direct = obj["id"];
    if (typeof direct === "number" && Number.isFinite(direct)) return direct;

    const data = obj["data"];
    if (data && typeof data === "object") {
      const nested = (data as Record<string, unknown>)["id"];
      if (typeof nested === "number" && Number.isFinite(nested)) return nested;
    }

    return null;
  };

  async function createLesson() {
    if (!subcourseId) {
      setError("Nincs kiválasztott subcourse.");
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("A name kötelező.");
      return;
    }
    if (trimmedName.length > 255) {
      setError("A name max 255 karakter lehet.");
      return;
    }

    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setError("A description kötelező.");
      return;
    }
    if (trimmedDesc.length > 512) {
      setError("A description max 512 karakter lehet.");
      return;
    }

    const numericXp = Number(xp);
    if (!Number.isFinite(numericXp) || numericXp < 0) {
      setError("Az xp csak 0 vagy pozitív szám lehet.");
      return;
    }

    const anyResourceField = Boolean(resourceUrl.trim());
    const trimmedResourceUrl = resourceUrl.trim();

    if (anyResourceField) {
      if (!trimmedResourceUrl) {
        setError("A lesson_resource resource_url kötelező, ha resource-t küldesz.");
        return;
      }
      if (trimmedResourceUrl.length > 512) {
        setError("A resource_url max 512 karakter lehet.");
        return;
      }
    }

    // Intentionally left empty: you will wire the API route.
    

    setIsSaving(true);
    setError(null);

    try {
      const body = {
        
          subcourse_id: subcourseId,
          name: trimmedName,
          index: 0,
          description: trimmedDesc,
          xp: numericXp,
        
      };

      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify(body),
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

      const createdLessonPayload: unknown = await res.json().catch(() => null);
      const createdLessonId = extractCreatedLessonId(createdLessonPayload);

      if (anyResourceField) {
        if (!createdLessonId) {
          setError("Nem kaptam vissza lesson_id-t a lesson létrehozásból.");
          return;
        }

        const body2 = {
          lesson_id: createdLessonId,
          format_type: "video",
          resource_url: trimmedResourceUrl,
        };

        const res2 = await fetch("/api/lesson_resources", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
            ...(token ? { authorization: `Bearer ${token}` } : {}),
          },
          credentials: "include",
          body: JSON.stringify(body2),
        });

        if (res2.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (!res2.ok) {
          const txt = await res2.text().catch(() => "");
          setError(txt || `Nem sikerült létrehozni (HTTP ${res2.status}).`);
          return;
        }
      }

      

      setName("");
      setDescription("");
      setXp("0");
      setResourceUrl("");
      setIsOpen(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!canCreate) return null;

  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">Lessons</span>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setIsOpen((v) => !v);
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/20 text-sm font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Add lesson"
        >
          +
        </button>
      </div>

      {isOpen ? (
        <div className="rounded-xl border border-white/10 bg-black/20 p-3">
          <div className="grid gap-2">
            <input
              value={String(subcourseId ?? "")}
              readOnly
              placeholder="subcourse_id"
              className="w-full cursor-not-allowed rounded-md border border-white/10 bg-black/15 px-2.5 py-2 text-sm text-white/70 placeholder:text-white/35"
            />

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="name"
              className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="description"
              rows={3}
              className="w-full resize-none rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
            />

            <input
              value={xp}
              onChange={(e) => setXp(e.target.value)}
              placeholder="xp"
              inputMode="numeric"
              className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
            />

            <div className="mt-1 rounded-lg border border-white/10 bg-black/15 p-2">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">Lesson resource (optional)</p>
              <div className="grid gap-2">
                <div className="w-full">
                  <LessonVideoUploader token={token} onUploadSuccess={(url) => setResourceUrl(url)} />
                  {resourceUrl ? (
                    <p className="mt-1 truncate text-xs text-white/50" title={resourceUrl}>
                      {resourceUrl}
                    </p>
                  ) : null}
                </div>
              </div>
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
                onClick={createLesson}
                className="rounded-md px-3 py-1.5 text-xs font-semibold course-accent-button disabled:opacity-60"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
