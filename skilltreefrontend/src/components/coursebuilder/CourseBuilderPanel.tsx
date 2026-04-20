"use client";

import React from "react";
import type Course from "@/src/models/Course";
import { useRouter } from "next/navigation";
import { fetchCoursesByOwner } from "@/src/lib/course";
import Category from "@/src/models/Category";
import VideoUploader from './VideoUploader';

type PayInterval = "month" | "year";

type CourseCreatePayload = Pick<
  Course,
  | "category_id"
  | "owner_id"
  | "course_name"
  | "description"
  | "price"
  | "pay_interval"
  | "max_level"
  | "primary_color"
  | "secondary_color"
  | "preview_video_url"
  | "course_logo"
  | "banner_img"
  | "design_img"
  | "side_img"
  | "membercount"
>;

type CourseDraft = Omit<CourseCreatePayload, "owner_id" | "category_id" | "price" | "max_level"> & {
  category_id: string;
  price: string;
  max_level: string;
  membercount: number;
  course_logo: File | string;
  banner_img: File | string;
  design_img: File | string;
  side_img: File | string;
};

const getPreviewUrl = (img: File | string | undefined | null) => {
  if (!img) return "";
  if (img instanceof File) return URL.createObjectURL(img);
  return img; 
};

const initialDraft: CourseDraft = {
  course_name: "",
  description: "",
  category_id: "",
  max_level: "1",
  price: "",
  pay_interval: "month",
  primary_color: "#10b981",
  secondary_color: "#0f172a",
  preview_video_url: "",
  course_logo: "",
  banner_img: "",
  design_img: "",
  side_img: "",
  membercount: 0,
};

type CategoryOption = Pick<Category, "id" | "name">;

function isCategoryOption(value: unknown): value is CategoryOption {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "number" && typeof v.name === "string";
}

function categoriesFromJson(json: unknown): CategoryOption[] {
  const arr: unknown[] = Array.isArray(json)
    ? json
    : json && typeof json === "object"
      ? (Array.isArray((json as Record<string, unknown>).data)
          ? ((json as Record<string, unknown>).data as unknown[])
          : Array.isArray((json as Record<string, unknown>).categories)
            ? ((json as Record<string, unknown>).categories as unknown[])
            : [])
      : [];

  return arr.filter(isCategoryOption).map((c) => ({ id: c.id, name: c.name }));
}

function FantasyCategorySelect({
  value,
  onChange,
  options,
  placeholder,
  isLoading,
}: {
  value: string;
  onChange: (nextValue: string) => void;
  options: CategoryOption[];
  placeholder: string;
  isLoading: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const selectedLabel = React.useMemo(() => {
    const selectedId = Number(value);
    if (!Number.isFinite(selectedId) || selectedId <= 0) return null;
    return options.find((o) => o.id === selectedId)?.name ?? null;
  }, [options, value]);

  React.useEffect(() => {
    if (!open) return;

    function onDocMouseDown(e: MouseEvent) {
      const root = rootRef.current;
      if (!root) return;
      if (e.target instanceof Node && !root.contains(e.target)) setOpen(false);
    }

    function onDocKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onDocKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      {/* keep a real select in sync (semantics + simple fallback) */}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      >
        <option value="" />
        {options.map((o) => (
          <option key={o.id} value={String(o.id)}>
            {o.name}
          </option>
        ))}
      </select>

      <div className="relative rounded-2xl bg-linear-to-br from-emerald-500/30 via-slate-800/80 to-emerald-500/10 p-px">
        <div className="relative overflow-hidden rounded-2xl bg-slate-950/60">
          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-emerald-500/10" />

          <div className="pointer-events-none absolute left-2 top-2 h-4 w-4 rotate-45 rounded-[5px] border border-emerald-500/20 bg-slate-950/50" />
          <div className="pointer-events-none absolute right-2 top-2 h-4 w-4 rotate-45 rounded-[5px] border border-emerald-500/20 bg-slate-950/50" />
          <div className="pointer-events-none absolute left-2 bottom-2 h-4 w-4 rotate-45 rounded-[5px] border border-emerald-500/20 bg-slate-950/50" />
          <div className="pointer-events-none absolute right-2 bottom-2 h-4 w-4 rotate-45 rounded-[5px] border border-emerald-500/20 bg-slate-950/50" />

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={
              "relative z-10 w-full rounded-2xl px-4 py-3 pr-10 text-left text-sm font-semibold tracking-wide text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/35 " +
              (open ? "ring-1 ring-emerald-500/20" : "")
            }
          >
            <span className={selectedLabel ? "" : "text-slate-400"}>
              {selectedLabel ?? (isLoading ? "Kategóriák betöltése…" : placeholder)}
            </span>

            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
              <span className="block h-6 w-6 rounded-xl border border-slate-800 bg-slate-950/50" />
              <span className="absolute inset-0 grid place-items-center text-slate-300/90">
                {open ? "▲" : "▼"}
              </span>
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-full z-20 mt-2">
          <div className="rounded-2xl bg-linear-to-br from-emerald-500/25 via-slate-800/70 to-emerald-500/10 p-px">
            <div className="max-h-64 overflow-auto rounded-2xl border border-slate-800/80 bg-slate-950/85 backdrop-blur-md p-2">
              {options.length === 0 ? (
                <div className="px-3 py-2 text-sm text-slate-400">
                  {isLoading ? "Betöltés…" : "Nincs kategória"}
                </div>
              ) : (
                options.map((o) => {
                  const isSelected = String(o.id) === value;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        onChange(String(o.id));
                        setOpen(false);
                      }}
                      className={
                        "w-full rounded-xl px-3 py-2 text-left text-sm transition " +
                        (isSelected
                          ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-100"
                          : "text-slate-100/90 hover:bg-emerald-500/10")
                      }
                    >
                      {o.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function messageFromJson(json: unknown, fallback: string) {
  if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
  }
  return fallback;
}

function draftToPayload(
  draft: CourseDraft,
  ownerId: number | undefined,
):
  | { ok: true; value: CourseCreatePayload }
  | { ok: false; error: string } {
  if (!ownerId || !Number.isFinite(ownerId) || ownerId <= 0) {
    return { ok: false, error: "Nincs bejelentkezett felhasználó (owner_id)." };
  }
  if (!draft.course_name.trim()) return { ok: false, error: "Hiányzik a kurzus neve." };
  if (!draft.description.trim()) return { ok: false, error: "Hiányzik a leírás." };
  if (!draft.category_id.trim()) return { ok: false, error: "Hiányzik a kategória ID." };
  if (!draft.price.trim()) return { ok: false, error: "Hiányzik az ár." };
  if (!draft.max_level.trim()) return { ok: false, error: "Hiányzik a max level." };

  const category_id = Number(draft.category_id);
  const price = Number(draft.price);
  const max_level = Number(draft.max_level);

  if (!Number.isFinite(category_id) || category_id <= 0) {
    return { ok: false, error: "Hibás kategória ID." };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { ok: false, error: "Hibás ár." };
  }
  if (!Number.isFinite(max_level) || max_level < 1) {
    return { ok: false, error: "Hibás max level." };
  }

  return {
    ok: true,
    value: {
      category_id,
      owner_id: ownerId,
      course_name: draft.course_name.trim(),
      description: draft.description.trim(),
      price,
      pay_interval: draft.pay_interval,
      max_level,
      primary_color: draft.primary_color,
      secondary_color: draft.secondary_color,
      preview_video_url: draft.preview_video_url,
      course_logo: draft.course_logo,
      banner_img: draft.banner_img,
      design_img: draft.design_img,
      side_img: draft.side_img,
      membercount: draft.membercount,   
    },
  };
}

// régi handleSubmit
// async function handleSubmit(payload: CourseCreatePayload, coursecreatenumber?: number) {
//     const usercoursesnum = (await fetchCoursesByOwner(payload.owner_id)).length;

//     if (coursecreatenumber === undefined || coursecreatenumber < 1 || usercoursesnum >= coursecreatenumber){
//         return Promise.reject(new Error("Elérted a létrehozható kurzusok számának limitjét."));
//     }
//     else{
//         const res = await fetch("/api/courses", {
//     method: "POST",
//     credentials: "include",
//     headers: {
//       "content-type": "application/json",
//       accept: "application/json",
//     },
//     body: JSON.stringify(payload),
//   });

//   const text = await res.text();
//   const json = (() => {
//     try {
//       return text ? (JSON.parse(text) as unknown) : null;
//     } catch {
//       return null;
//     }
//   })();

//   if (!res.ok) {
//     throw new Error(messageFromJson(json, text || "Kurzus létrehozása sikertelen."));
//   }

//   return json ?? text;
//     }

  
// }

//új handlesubmit hogy lehessen képeket is feltölteni
async function handleSubmit(payload: any, coursecreatenumber?: number) {
  const usercoursesnum = (await fetchCoursesByOwner(payload.owner_id)).length;

  if (coursecreatenumber === undefined || coursecreatenumber < 1 || usercoursesnum >= coursecreatenumber) {
    return Promise.reject(new Error("Elérted a létrehozható kurzusok számának limitjét."));
  }

  // 1. Create the FormData object
  const formData = new FormData();

  // 2. Loop through the payload and append everything
  Object.entries(payload).forEach(([key, value]) => {
    // If the value exists (and isn't an empty string)
    if (value !== undefined && value !== null && value !== "") {
      // If it's a number or string, convert it to string
      if (typeof value === "string" || typeof value === "number") {
        formData.append(key, String(value));
      } 
      // If it's a File object (our images), append it directly!
      else if (value instanceof File) {
        formData.append(key, value);
      }
    }
  });

  // 3. Send the request
  const res = await fetch("/api/courses", {
    method: "POST",
    credentials: "include",
    headers: {
      accept: "application/json",
      // DO NOT put 'content-type' here. Let the browser handle it!
    },
    body: formData, // Send the FormData instead of JSON string
  });

  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  const text = await res.text();
  const json = (() => {
    try {
      return text ? (JSON.parse(text) as unknown) : null;
    } catch {
      return null;
    }
  })();

  if (!res.ok) {
    throw new Error(messageFromJson(json, text || "Kurzus létrehozása sikertelen."));
  }


  return json ?? text;
}

async function JoinCourse(courseId: number, userId: number) {
  if (!Number.isFinite(userId) || userId <= 0) {
    throw new Error("Nincs bejelentkezett felhasználó (userId)." );
  }
  if (!Number.isFinite(courseId) || courseId <= 0) {
    throw new Error("Hibás courseId." );
  }

  const formData = new FormData();
  formData.set("SID", String(courseId));

  const res = await fetch(`/api/join/${courseId}` , {
    method: "POST",
    credentials: "include",
    body: formData,
    headers: {
      accept: "application/json",
    },
  });

  // 409 = már tagja vagy, ezt nem tekintjük hibának
  if (res.status === 409) return;

  // 401 = nincs bejelentkezve
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let msg = text || `Join sikertelen (${res.status}).`;
    try {
      const parsed = text ? (JSON.parse(text) as unknown) : null;
      msg = messageFromJson(parsed, msg);
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
}

function extractCreatedCourseId(result: unknown): number | null {
  const asNumber = (v: unknown) => {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim()) {
      const n = Number(v);
      if (Number.isFinite(n)) return n;
    }
    return null;
  };

  if (!result) return null;
  if (typeof result !== "object") return null;
  if (Array.isArray(result)) return null;

  const obj = result as Record<string, unknown>;
  const direct = asNumber(obj.id);
  if (direct) return direct;

  if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) {
    const nested = obj.data as Record<string, unknown>;
    const nestedId = asNumber(nested.id);
    if (nestedId) return nestedId;
  }

  if (obj.course && typeof obj.course === "object" && !Array.isArray(obj.course)) {
    const nested = obj.course as Record<string, unknown>;
    const nestedId = asNumber(nested.id);
    if (nestedId) return nestedId;
  }

  return null;
}

const onJoin = async (payload: any) => {
    if (!Number.isFinite(payload.course_id) || payload.course_id <= 0) return;

    try {
      const formData = new FormData();
      formData.set("SID", String(payload.course_id));

      const res = await fetch(`/api/join/${payload.course_id}`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (process.env.NODE_ENV === "development") {
        const updated = res.headers.get("x-membercount-updated");
        const dbg = res.headers.get("x-membercount-debug");
        console.info(`[join] status=${res.status} x-membercount-updated=${updated} x-membercount-debug=${dbg ?? ""}`);
      }

      const text = await res.text().catch(() => "");
      console.error("Join failed:", res.status, text);
    } catch (e) {
      console.error("Join request error:", e);
    }
  };

function FieldLabel({ title, required }: { title: string; required?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-slate-100">{title}</span>
      {required ? (
        <span className="text-xs text-slate-400">kötelező</span>
      ) : null}
    </div>
  );
}

function InputShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5">
      {children}
    </div>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        "mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 " +
        (props.className ?? "")
      }
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={
        "mt-2 min-h-30 w-full resize-y rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 " +
        (props.className ?? "")
      }
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={
        "mt-2 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 " +
        (props.className ?? "")
      }
    />
  );
}

export default function CourseBuilderPanel({ userid, courseNumber, token }: { userid?: number; courseNumber?: number; token?: string }) {
    const router = useRouter();
  const [draft, setDraft] = React.useState<CourseDraft>(initialDraft);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [categories, setCategories] = React.useState<Array<Pick<Category, "id" | "name">>>([]);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(false);

  const canSubmit = Boolean(draft.course_name.trim() && draft.description.trim());

  React.useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setIsLoadingCategories(true);
        const res = await fetch("/api/categories", {
          method: "GET",
          headers: { accept: "application/json" },
        });

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        const json = (await res.json()) as unknown;
        if (cancelled) return;
        setCategories(categoriesFromJson(json));
      } catch {
        if (!cancelled) setCategories([]);
      } finally {
        if (!cancelled) setIsLoadingCategories(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  function update<K extends keyof CourseDraft>(key: K, value: CourseDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!canSubmit) {
      setError("Add meg legalább a kurzus nevét és leírását.");
      return;
    }

    const converted = draftToPayload(draft, userid);
    if (!converted.ok) {
      setError(converted.error);
      return;
    }

    try {
      setIsSaving(true);
    const created = await handleSubmit(converted.value, courseNumber);

    // 1) próbáljuk a response-ból kinyerni az új kurzus id-ját
    let createdCourseId = extractCreatedCourseId(created);

    // 2) fallback: kérjük le a kurzusokat és keressük meg a legfrissebbet név + owner alapján
    if (!createdCourseId && userid) {
      try {
        const res = await fetch("/api/courses", {
          method: "GET",
          headers: { accept: "application/json" },
          cache: "no-store",
        });

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        const json = (await res.json().catch(() => null)) as unknown;
        const obj = json && typeof json === "object" && !Array.isArray(json)
          ? (json as Record<string, unknown>)
          : null;
        const dataVal = obj ? obj.data : undefined;
        const arr: unknown[] = Array.isArray(json)
          ? json
          : Array.isArray(dataVal)
            ? (dataVal as unknown[])
            : [];

        const name = converted.value.course_name.trim();
        const asRecord = (v: unknown): v is Record<string, unknown> =>
          Boolean(v) && typeof v === "object" && !Array.isArray(v);
        const toNumber = (v: unknown) => {
          if (typeof v === "number" && Number.isFinite(v)) return v;
          if (typeof v === "string" && v.trim()) {
            const n = Number(v);
            if (Number.isFinite(n)) return n;
          }
          return NaN;
        };

        const mine = arr
          .filter(asRecord)
          .filter(
            (c) =>
              toNumber(c.owner_id) === userid &&
              String(c.course_name ?? "").trim() === name,
          );

        mine.sort((a, b) => toNumber(b.id) - toNumber(a.id));
        const best = mine[0];
        const bestId = best ? toNumber(best.id) : NaN;
        if (Number.isFinite(bestId)) createdCourseId = bestId;
      } catch {
        // ignore fallback errors
      }
    }

    // 3) auto-join a létrehozott kurzusra
    if (createdCourseId && userid) {
      await JoinCourse(createdCourseId, userid);
    }

      setSuccess("Sikeres mentés!");
      router.push("/"); // redirect to the same page to reset the form (could be improved by resetting state instead)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ismeretlen hiba.");
    } finally {
      setIsSaving(false);
    }
  }

  const previewTitle = draft.course_name.trim() || "Új kurzus";
  const previewDesc = draft.description.trim() || "Itt fog megjelenni a kurzus rövid leírása.";

  const payloadPreview: CourseCreatePayload = {
    category_id: Number(draft.category_id) || 0,
    owner_id: userid ?? 0,
    course_name: draft.course_name,
    description: draft.description,
    price: Number(draft.price) || 0,
    pay_interval: draft.pay_interval,
    max_level: Number(draft.max_level) || 1,
    primary_color: draft.primary_color,
    secondary_color: draft.secondary_color,
    preview_video_url: draft.preview_video_url,
    course_logo: draft.course_logo,
    banner_img: draft.banner_img,
    design_img: draft.design_img,
    side_img: draft.side_img,
    membercount: draft.membercount,
  };

  const selectedCategoryName = React.useMemo(() => {
    const selectedId = Number(draft.category_id);
    if (!Number.isFinite(selectedId) || selectedId <= 0) return null;
    return categories.find((c) => c.id === selectedId)?.name ?? null;
  }, [categories, draft.category_id]);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-linear-to-br from-emerald-100/10 via-slate-950 to-slate-950">
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-slate-100">Kurzus létrehozása</h1>
          <p className="max-w-3xl text-sm text-slate-400">
            Bal oldalt az élő előnézet, jobb oldalt a szerkesztési panel, ahol mindent
            szerkesztesz.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* EPIC CARD */}
          <div className="lg:col-span-5">
            <div className="sticky top-24">
              {/* French-card style double frame */}
              <div className="relative rounded-[28px] bg-linear-to-br from-emerald-500/25 via-slate-800/70 to-emerald-500/10 p-px">
                <div className="relative overflow-hidden rounded-[27px] bg-slate-950/40">
                  {/* forest haze */}
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-emerald-400/10 via-slate-950/30 to-slate-950/60" />
                  <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-emerald-500/5 blur-3xl" />

                  {/* inner inset frame */}
                  <div className="pointer-events-none absolute inset-4 rounded-[22px] border border-slate-800/80" />
                  <div className="pointer-events-none absolute inset-5 rounded-[20px] border border-emerald-500/10" />

                  {/* corner ornaments */}
                  <div className="pointer-events-none absolute left-4 top-4 h-7 w-7 rotate-45 rounded-md border border-emerald-500/20 bg-slate-950/50" />
                  <div className="pointer-events-none absolute right-4 top-4 h-7 w-7 rotate-45 rounded-md border border-emerald-500/20 bg-slate-950/50" />
                  <div className="pointer-events-none absolute left-4 bottom-4 h-7 w-7 rotate-45 rounded-md border border-emerald-500/20 bg-slate-950/50" />
                  <div className="pointer-events-none absolute right-4 bottom-4 h-7 w-7 rotate-45 rounded-md border border-emerald-500/20 bg-slate-950/50" />

                  {/* center pips */}
                  <div className="pointer-events-none absolute left-1/2 top-5 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-emerald-500/25 bg-emerald-400/10" />
                  <div className="pointer-events-none absolute left-1/2 bottom-5 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-emerald-500/25 bg-emerald-400/10" />
                  <div className="pointer-events-none absolute left-5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-emerald-500/20 bg-emerald-400/10" />
                  <div className="pointer-events-none absolute right-5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-emerald-500/20 bg-emerald-400/10" />

                  <div className="relative p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
                        {payloadPreview.course_logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={getPreviewUrl(payloadPreview.course_logo)}
                            alt="Course logo"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-[10px] uppercase tracking-wider text-slate-500">
                            sigil
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-100">{previewTitle}</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-right">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Price</p>
                      <p className="text-sm font-semibold text-slate-100">
                        {draft.price.trim() ? draft.price.trim() : "—"}
                        <span className="ml-1 text-xs text-slate-400">
                          /{draft.pay_interval === "month" ? "mo" : "yr"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800">
                    <div
                      className="relative h-36 bg-slate-950"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${payloadPreview.primary_color}, ${payloadPreview.secondary_color})`,
                      }}
                    >
                      {payloadPreview.banner_img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={getPreviewUrl(payloadPreview.banner_img)}
                            alt="Banner"
                            className="absolute inset-0 h-full w-full object-cover opacity-60"
                          />
                      ) : null}
                      <div className="absolute inset-0 bg-linear-to-t from-slate-950/70 via-slate-950/10 to-slate-950/20" />
                      <div className="absolute bottom-3 left-3 flex gap-2">
                        <span className="rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-[11px] text-slate-200">
                          Maximális szint {payloadPreview.max_level}
                        </span>
                        <span className="rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-[11px] text-slate-200">
                          Kategória {selectedCategoryName ?? "—"}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="line-clamp-4 text-sm text-slate-200/90">{previewDesc}</p>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">
                            Fő szín
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span
                              className="h-4 w-4 rounded border border-slate-700"
                              style={{ backgroundColor: payloadPreview.primary_color }}
                            />
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {payloadPreview.primary_color}
                            </p>
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">
                            Másodlagos szín
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span
                              className="h-4 w-4 rounded border border-slate-700"
                              style={{ backgroundColor: payloadPreview.secondary_color }}
                            />
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {payloadPreview.secondary_color}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Design</p>
                        <p className="mt-2 truncate text-xs text-slate-200">
                          {(payloadPreview.design_img as any) instanceof File 
                            ? (payloadPreview.design_img as any).name 
                            : (payloadPreview.design_img as string) || "—"}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Side</p>
                        <p className="mt-2 truncate text-xs text-slate-200">
                          {(payloadPreview.side_img as any) instanceof File 
                            ? (payloadPreview.side_img as any).name 
                            : (payloadPreview.side_img as string) || "—"}
                        </p>
                    </div>
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SCRIBE EDITOR */}
          <form onSubmit={onSubmit} className="lg:col-span-7">
            <div className="space-y-6">
              <InputShell>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">Alapok</h3>
                    <p className="mt-1 text-xs text-slate-400">Név, leírás, kategória.</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <FieldLabel title="Kurzus neve" required />
                    <TextInput
                      value={draft.course_name}
                      onChange={(e) => update("course_name", e.target.value)}
                      placeholder="Pl. Frontend Mastery"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <FieldLabel title="Leírás" required />
                    <TextArea
                      value={draft.description}
                      onChange={(e) => update("description", e.target.value)}
                      placeholder="Rövid, ütős leírás a kurzusról…"
                      required
                    />
                  </div>

                  <div>
                    <FieldLabel title="Cat" required />
                    <div className="mt-2">
                      <FantasyCategorySelect
                        value={draft.category_id}
                        onChange={(next) => update("category_id", next)}
                        options={categories}
                        placeholder="Válassz kategóriát"
                        isLoading={isLoadingCategories}
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel title="Max level" />
                    <TextInput
                      value={draft.max_level}
                      onChange={(e) => update("max_level", e.target.value)}
                      inputMode="numeric"
                      placeholder="Pl. 12"
                    />
                  </div>
                </div>
              </InputShell>

              <InputShell>
                <h3 className="text-base font-semibold text-slate-100">Árazás</h3>
                <p className="mt-1 text-xs text-slate-400">Ár + ismétlődés.</p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <FieldLabel title="Ár" required />
                    <TextInput
                      value={draft.price}
                      onChange={(e) => update("price", e.target.value)}
                      inputMode="decimal"
                      placeholder="Pl. 39.99"
                    />
                  </div>
                  <div>
                    <FieldLabel title="Fizetési periódus" required />
                    <Select
                      value={draft.pay_interval}
                      onChange={(e) => update("pay_interval", e.target.value as PayInterval)}
                    >
                      <option value="month">Havi</option>
                      <option value="year">Éves</option>
                    </Select>
                  </div>
                </div>
              </InputShell>

              <InputShell>
                <h3 className="text-base font-semibold text-slate-100">Színek</h3>
                <p className="mt-1 text-xs text-slate-400">Ezek adják a kártya színvilágát.</p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <FieldLabel title="Primary color" required />
                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="color"
                        value={draft.primary_color}
                        onChange={(e) => update("primary_color", e.target.value)}
                        className="h-10 w-14 rounded-xl border border-slate-800 bg-slate-950/60"
                        aria-label="Primary color"
                      />
                      <TextInput
                        value={draft.primary_color}
                        onChange={(e) => update("primary_color", e.target.value)}
                        placeholder="#10b981"
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel title="Secondary color" required />
                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="color"
                        value={draft.secondary_color}
                        onChange={(e) => update("secondary_color", e.target.value)}
                        className="h-10 w-14 rounded-xl border border-slate-800 bg-slate-950/60"
                        aria-label="Secondary color"
                      />
                      <TextInput
                        value={draft.secondary_color}
                        onChange={(e) => update("secondary_color", e.target.value)}
                        placeholder="#0f172a"
                      />
                    </div>
                  </div>
                </div>
              </InputShell>

              <InputShell>
                <h3 className="text-base font-semibold text-slate-100">Média</h3>
                <p className="mt-1 text-xs text-slate-400">Logo, banner, képek, videó.</p>

                <div>
                    <FieldLabel title="Preview video URL" />
                    <div className="mt-4">
                        <VideoUploader 
                            token={token ?? ""}
                            onUploadSuccess={(url) => update("preview_video_url", url)} 
                        />
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <FieldLabel title="Course logo" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) update("course_logo", file as any);
                      }}
                      className="mt-1 block w-full text-sm text-slate-400 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-500/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-500 hover:file:bg-emerald-500/20"
                    />
                  </div>
                  <div>
                    <FieldLabel title="Banner image" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) update("banner_img", file as any);
                      }}
                      className="mt-1 block w-full text-sm text-slate-400 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-500/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-500 hover:file:bg-emerald-500/20"
                    />
                  </div>
                  <div>
                    <FieldLabel title="Design image" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) update("design_img", file as any);
                      }}
                      className="mt-1 block w-full text-sm text-slate-400 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-500/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-500 hover:file:bg-emerald-500/20"
                    />
                  </div>
                  <div>
                    <FieldLabel title="Side image" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) update("side_img", file as any);
                      }}
                      className="mt-1 block w-full text-sm text-slate-400 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-500/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-500 hover:file:bg-emerald-500/20"
                    />
                  </div>
                </div>
              </InputShell>

              <div className="flex items-center justify-between gap-4">
                <div>
                  {error ? (
                    <p className="text-sm text-rose-300">{error}</p>
                  ) : success ? (
                    <p className="text-sm text-emerald-200">{success}</p>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Mentés/validáció bekötése a következő lépés.
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className={
                    "rounded-2xl px-5 py-2.5 text-sm font-semibold text-slate-950 transition focus:outline-none focus:ring-2 focus:ring-emerald-500/40 " +
                    (canSubmit
                      ? "bg-emerald-400 hover:bg-emerald-300"
                      : "bg-slate-700 text-slate-300")
                  }
                  disabled={!canSubmit || isSaving}
                >
                  {isSaving ? "Mentés…" : "Kurzus létrehozása"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
