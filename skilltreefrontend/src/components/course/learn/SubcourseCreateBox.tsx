"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export default function SubcourseCreateBox({
  courseId,
  ownerId,
  userId,
  token,
}: {
  courseId: number | undefined;
  ownerId: number | undefined;
  userId: number | undefined;
    token: string | undefined;
}) {
  const router = useRouter();
  const canCreate = useMemo(() => Boolean(ownerId && userId && ownerId === userId), [ownerId, userId]);

  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageUpload, setImageUpload] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [unlockLessonId, setUnlockLessonId] = useState("0");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  async function uploadImage(file: File) {
    setImageUpload("uploading");
    setError(null);

    try {
      const formData = new FormData();
      // Keep parity with existing chat attachment upload.
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
            headers: {
                Authorization: `Bearer ${token ?? ""}`,
            },
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        setImageUpload("error");
        setError(txt || `Nem sikerült feltölteni (HTTP ${res.status}).`);
        return;
      }

      const data = (await res.json().catch(() => null)) as any;
      const nextPath =
        (data && typeof data.path === "string" && data.path) ||
        (data && typeof data.url === "string" && data.url) ||
        (data && typeof data.image_url === "string" && data.image_url) ||
        "";

      if (!nextPath) {
        setImageUpload("error");
        setError("A feltöltés sikerült, de nem jött vissza path/url.");
        return;
      }

      setImageUrl(nextPath);
      setImageUpload("success");
    } catch (e) {
      setImageUpload("error");
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  function clearSelectedImage() {
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(null);
    setImageUpload("idle");
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function createSubcourse() {
    if (!courseId) {
      setError("Nincs aktív kurzus azonosító.");
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("A subcourse név kötelező.");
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
      const res = await fetch(`/api/subcourses`, {
        method: "POST",
        headers: { "Content-Type": "application/json", accept: "application/json",
            authorization: `Bearer ${token ?? ""}`
         },
        credentials: "include",
        body: JSON.stringify({
          name: trimmedName,
          course_id: courseId,
          index: 0,
          unlock_lesson_id: unlock,
          image_url: imageUrl.trim() || null,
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

      setName("");
      setUnlockLessonId("0");
      setImageUrl("");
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
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">Subcourses</span>
        {(userId && ownerId && ownerId === userId) ? (
        <button
          type="button"
          onClick={() => {
            setError(null);
            setIsOpen((v) => !v);
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/20 text-sm font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Add subcourse"
        >
          +
        </button>
        ) : null}
      </div>

      {isOpen ? (
        <div className="rounded-xl border border-white/10 bg-black/20 p-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="name"
              className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
            />

            <div className="grid grid-cols-1 gap-2">
              <input
                value={unlockLessonId}
                onChange={(e) => setUnlockLessonId(e.target.value)}
                placeholder="unlock_lesson_id"
                inputMode="numeric"
                className="w-full rounded-md border border-white/10 bg-black/25 px-2.5 py-2 text-sm text-white placeholder:text-white/35"
              />
              
            </div>

            <div className="rounded-lg border border-white/10 bg-black/20 p-2">
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp, image/gif"
                ref={fileInputRef}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  const objectUrl = URL.createObjectURL(file);
                  setLocalPreviewUrl((prev) => {
                    if (prev) URL.revokeObjectURL(prev);
                    return objectUrl;
                  });
                  uploadImage(file);
                }}
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={imageUpload === "uploading"}
                  className="inline-flex items-center justify-center rounded-md border border-white/10 bg-black/25 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 disabled:opacity-60"
                >
                  {localPreviewUrl ? "Replace image" : "Upload image"}
                </button>

                {localPreviewUrl ? (
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    disabled={imageUpload === "uploading"}
                    className="inline-flex items-center justify-center rounded-md px-3 py-2 text-xs font-semibold text-white/70 hover:text-white disabled:opacity-60"
                  >
                    Clear
                  </button>
                ) : null}

                <div className="ml-auto text-xs text-white/60">
                  {imageUpload === "uploading" ? "Uploading..." : imageUpload === "success" ? "Uploaded" : imageUpload === "error" ? "Upload failed" : ""}
                </div>
              </div>

              {localPreviewUrl ? (
                <div className="mt-2 overflow-hidden rounded-md border border-white/10 bg-black/25">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={localPreviewUrl} alt="Preview" className="h-24 w-full object-cover opacity-90" />
                </div>
              ) : null}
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
                onClick={createSubcourse}
                className="rounded-md px-3 py-1.5 text-xs font-semibold learn-primary-button disabled:opacity-60"
                disabled={isSaving || imageUpload === "uploading"}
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
