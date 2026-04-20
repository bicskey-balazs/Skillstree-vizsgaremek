"use client";

import React from "react";



type CategoryRow = {
  id: number;
  name: string;
};

type CourseRow = {
  id: number;
  category_id: number;
  owner_id: number;
  course_name: string;
  description: string;
  price: number;
  pay_interval: string;
  max_level: number;
  primary_color?: string;
  secondary_color?: string;
  preview_video_url?: string;
  course_logo?: string;
  banner_img?: string;
  design_img?: string;
  side_img?: string;
  membercount?: number;
};

type UserRow = {
  id: number;
  name: string;
  email: string;
  isadmin?: boolean;
  profile_picture?: string;
  coursecreatenumber?: number;
};

const initialNewCourse = {
  course_name: "",
  description: "",
  category_id: "",
  side_img: "",
  owner_id: "",
  price: "",
  pay_interval: "month",
  max_level: "1",
  primary_color: "#10b981",
  secondary_color: "#0f172a",
  preview_video_url: "https://example.com/preview",
  course_logo: "https://example.com/logo.png",
  banner_img: "https://example.com/banner.png",
  design_img: "https://example.com/design.png",
  membercount: "0",
};

type NewCourseForm = typeof initialNewCourse;

function unwrapList<T>(json: unknown): T[] {
  if (Array.isArray(json)) return json as T[];
  if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
  }
  return [];
}

async function fetchJson(input: RequestInfo, init?: RequestInit) {
  const res = await fetch(input, {
    ...init,
    credentials: "include",
    headers: {
      accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const text = await res.text();
  const json = (() => {
    if (!text) return null;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return null;
    }
  })();

  if (!res.ok) {
    // If the session is expired/invalid or user isn't allowed, bounce to home.
    if (res.status === 401 || res.status === 403) {
      if (typeof window !== "undefined") {
        fetch("/api/logout", { method: "POST" }).finally(() => {

          window.location.assign("/login");
        });
      }
    }

    const msg = (() => {
      if (json && typeof json === "object") {
        const obj = json as Record<string, unknown>;
        // Laravel-style validation errors: { message, errors: { field: ["..."] } }
        if (obj.errors && typeof obj.errors === "object") {
          const errorsObj = obj.errors as Record<string, unknown>;
          for (const value of Object.values(errorsObj)) {
            if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) {
              return value[0];
            }
          }
        }
        if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
      }
      if (text && text.trim()) return text;
      return `${res.status} ${res.statusText}`;
    })();
    throw new Error(String(msg));
  }

  return json ?? text;
}

export default function AdminPanel( {userId}: { userId: number }) {

  const imageBaseUrl = process.env.S3_BASE_URL || "https://vizsgaremek-pfp.s3.eu-north-1.amazonaws.com";

  const [usersLoading, setUsersLoading] = React.useState(true);
  const [categoriesLoading, setCategoriesLoading] = React.useState(true);
  const [coursesLoading, setCoursesLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [categories, setCategories] = React.useState<CategoryRow[]>([]);
  const [courses, setCourses] = React.useState<CourseRow[]>([]);

  const [newCategoryName, setNewCategoryName] = React.useState("");

  const [newCourse, setNewCourse] = React.useState<NewCourseForm>(initialNewCourse);

  const [editingCategoryId, setEditingCategoryId] = React.useState<number | null>(
    null,
  );
  const [editingCategoryName, setEditingCategoryName] = React.useState("");

  const [editingCourseId, setEditingCourseId] = React.useState<number | null>(null);
  const [editingCourse, setEditingCourse] = React.useState<Partial<CourseRow>>({});

  const [newUser, setNewUser] = React.useState({
    name: "",
    email: "",
    password: "",
    isadmin: false,
    profile_picture: "",
  });

  const [editingUserId, setEditingUserId] = React.useState<number | null>(null);
  const [editingUser, setEditingUser] = React.useState<Partial<UserRow> & { password?: string }>({});

  async function loadUsers() {
    setUsersLoading(true);
    setError(null);
    try {
      const usersJson = await fetchJson("/api/admin/users");
      setUsers(unwrapList<UserRow>(usersJson));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    } finally {
      setUsersLoading(false);
    }
  }

  async function loadCategories() {
    setCategoriesLoading(true);
    setError(null);
    try {
      const catJson = await fetchJson("/api/admin/categories");
      setCategories(unwrapList<CategoryRow>(catJson));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    } finally {
      setCategoriesLoading(false);
    }
  }

  async function loadCourses() {
    setCoursesLoading(true);
    setError(null);
    try {
      const courseJson = await fetchJson("/api/admin/courses");
      setCourses(unwrapList<CourseRow>(courseJson));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    } finally {
      setCoursesLoading(false);
    }
  }

  React.useEffect(() => {
    // Users first (requested), then load the rest.
    void loadUsers().then(() => {
      void loadCategories();
      void loadCourses();
    });
  }, []);

  async function createCategory() {
    const name = newCategoryName.trim();
    if (!name) return;

    setError(null);
    try {
      await fetchJson("/api/admin/categories", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setNewCategoryName("");
      await loadCategories();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function saveCategoryEdit(id: number) {
    const name = editingCategoryName.trim();
    if (!name) return;

    setError(null);
    try {
      await fetchJson(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setEditingCategoryId(null);
      setEditingCategoryName("");
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, name } : c)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function deleteCategory(id: number) {
    setError(null);
    try {
      await fetchJson(`/api/admin/categories/${id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function createCourse() {
    const payload = {
      course_name: newCourse.course_name.trim(),
      description: newCourse.description.trim(),
      category_id: Number(newCourse.category_id),
      owner_id: Number(newCourse.owner_id),
      price: Number(newCourse.price),
      pay_interval: newCourse.pay_interval,
      max_level: Number(newCourse.max_level),
      primary_color: newCourse.primary_color,
      secondary_color: newCourse.secondary_color,
      preview_video_url: newCourse.preview_video_url,
      course_logo: newCourse.course_logo,
      banner_img: newCourse.banner_img,
      design_img: newCourse.design_img,
      membercount: Number(newCourse.membercount),
      side_img: newCourse.side_img,
      
    };

    if (!payload.course_name || !payload.description) {
      setError("Add meg a kurzus nevét és leírását.");
      return;
    }
    if (!Number.isFinite(payload.category_id) || payload.category_id <= 0) {
      setError("Érvénytelen kategória ID (category_id).");
      return;
    }
    if (!Number.isFinite(payload.owner_id) || payload.owner_id <= 0) {
      setError("Érvénytelen owner ID (owner_id).");
      return;
    }
    if (!Number.isFinite(payload.price)) {
      setError("Érvénytelen ár (price).");
      return;
    }
    if (!Number.isFinite(payload.max_level) || payload.max_level <= 0) {
      setError("Érvénytelen max level (max_level).");
      return;
    }

    // Prevent backend FK crashes by ensuring referenced rows exist.
    if (categories.length > 0 && !categories.some((c) => c.id === payload.category_id)) {
      setError("Nincs ilyen kategória ID (category_id). Válassz létezőt.");
      return;
    }
    if (users.length > 0 && !users.some((u) => u.id === payload.owner_id)) {
      setError("Nincs ilyen felhasználó ID (owner_id). Válassz létezőt.");
      return;
    }

    setError(null);
    try {
      await fetchJson("/api/admin/courses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      setNewCourse(initialNewCourse);
      await loadCourses();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function saveCourseEdit(id: number) {
    const payload: Record<string, unknown> = {};
    if (typeof editingCourse.course_name === "string") {
      payload.course_name = editingCourse.course_name.trim();
    }
    if (typeof editingCourse.description === "string") {
      payload.description = editingCourse.description.trim();
    }
    if (typeof editingCourse.category_id === "number") {
      payload.category_id = editingCourse.category_id;
    }
    if (typeof editingCourse.owner_id === "number") {
      payload.owner_id = editingCourse.owner_id;
    }
    if (typeof editingCourse.price === "number") {
      payload.price = editingCourse.price;
    }
    if (typeof editingCourse.pay_interval === "string") {
      payload.pay_interval = editingCourse.pay_interval;
    }
    if (typeof editingCourse.max_level === "number") {
      payload.max_level = editingCourse.max_level;
    }
    if (typeof editingCourse.side_img === "string") {
      payload.side_img = editingCourse.side_img.trim();
    }

    setError(null);
    try {
      await fetchJson(`/api/admin/courses/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      setEditingCourseId(null);
      setEditingCourse({});
      setCourses((prev) =>
        prev.map((c) =>
          c.id === id
            ? ({
                ...c,
                ...(payload as Partial<CourseRow>),
              } as CourseRow)
            : c,
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function deleteCourse(id: number) {
    setError(null);
    try {
      await fetchJson(`/api/admin/courses/${id}`, { method: "DELETE" });
      setCourses((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function createUser() {
    const payload = {
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      password: newUser.password,
      isadmin: newUser.isadmin,
      profile_picture: newUser.profile_picture.trim(),
    };

    if (!payload.name || !payload.email || !payload.password || !payload.profile_picture) {
      setError("Add meg a nevet, email címet, jelszót és profilképet.");
      return;
    }

    setError(null);
    try {
      const form = new FormData();
      form.append("name", payload.name);
      form.append("email", payload.email);
      form.append("password", payload.password);
      form.append("isadmin", payload.isadmin ? "1" : "0");
      form.append("profile_picture", payload.profile_picture);
      // Keep parity with your existing registration flow.
      form.append("coursecreatenumber", "1");

      await fetchJson("/api/admin/users", {
        method: "POST",
        body: form,
      });
      setNewUser({ name: "", email: "", password: "", isadmin: false, profile_picture: "" });
      await loadUsers();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function saveUserEdit(id: number) {
    const currentUser = users.find((u) => u.id === id);
    const payload: Record<string, unknown> = {};
    if (typeof editingUser.name === "string") payload.name = editingUser.name.trim();
    if (typeof editingUser.email === "string") {
      const nextEmail = editingUser.email.trim();
      const prevEmail = currentUser?.email ?? "";
      if (nextEmail && nextEmail !== prevEmail) {
        payload.email = nextEmail;
      }
    }
    if (typeof editingUser.isadmin === "boolean") payload.isadmin = editingUser.isadmin;
    if (typeof editingUser.profile_picture === "string") {
      payload.profile_picture = editingUser.profile_picture.trim();
    }
    if (typeof editingUser.password === "string" && editingUser.password) {
      payload.password = editingUser.password;
    }

    setError(null);
    try {
      await fetchJson(`/api/admin/users/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      setEditingUserId(null);
      setEditingUser({});
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id
            ? ({
                ...u,
                ...(payload as Partial<UserRow>),
              } as UserRow)
            : u,
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  async function deleteUser(id: number) {
    setError(null);
    if(userId === id) {
      return setError("Nem törölheted saját magad.");
    }
    try {
      await fetchJson(`/api/admin/users/${id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ismeretlen hiba.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.25em] text-emerald-300/70">
          Admin
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-emerald-50">
          Admin Settings
        </h1>
        <p className="text-sm text-emerald-200/80 max-w-3xl">
          Kurzusok és kategóriák kezelése egy helyen.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-6">
        {/* Users (first) */}
        <section className="rounded-2xl border border-emerald-700/40 bg-slate-950/70 backdrop-blur-xl shadow-xl shadow-emerald-900/30 overflow-hidden">
          <header className="p-6 border-b border-emerald-700/30">
            <h2 className="text-lg font-semibold text-emerald-50">Felhasználók</h2>
            <p className="text-xs text-emerald-200/80">
              Admin jogok, szerepkör, alapadatok.
            </p>
          </header>

          <div className="p-6 space-y-4">
            <div className="grid gap-3 lg:grid-cols-5">
              <input
                value={newUser.name}
                onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                placeholder="Név"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newUser.email}
                onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newUser.password}
                onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                placeholder="Jelszó"
                type="password"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newUser.profile_picture}
                onChange={(e) =>
                  setNewUser((p) => ({ ...p, profile_picture: e.target.value }))
                }
                placeholder="Profilkép (URL)"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-700/40 bg-slate-950/50 px-3 py-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-emerald-200/80">
                  Admin
                </label>
                <input
                  type="checkbox"
                  checked={newUser.isadmin}
                  onChange={(e) => setNewUser((p) => ({ ...p, isadmin: e.target.checked }))}
                  className="h-4 w-4 accent-emerald-400"
                />
              </div>

              <div className="lg:col-span-5 flex justify-end">
                <button
                  type="button"
                  onClick={createUser}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-950 shadow-lg shadow-emerald-900/50 hover:bg-emerald-400 transition"
                >
                  User létrehozás
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-700/30 overflow-hidden">
              <div className="max-h-130 overflow-auto divide-y divide-emerald-700/20">
                {usersLoading ? (
                  <div className="p-4 text-sm text-emerald-200/80">Betöltés…</div>
                ) : users.length === 0 ? (
                  <div className="p-4 text-sm text-emerald-200/80">Nincs adat.</div>
                ) : (
                  users.map((u) => {
                    const isEditing = editingUserId === u.id;
                    return (
                      <div key={u.id} className="p-4 flex items-start gap-3">
                        <div className="flex-1">
                          {isEditing ? (
                            <div className="grid gap-3 lg:grid-cols-5">
                              <input
                                value={String(editingUser.name ?? u.name)}
                                onChange={(e) => setEditingUser((p) => ({ ...p, name: e.target.value }))}
                                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                              />
                              <input
                                value={String(editingUser.email ?? u.email)}
                                onChange={(e) => setEditingUser((p) => ({ ...p, email: e.target.value }))}
                                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                              />
                              <input
                                value={String(editingUser.password ?? "")}
                                onChange={(e) => setEditingUser((p) => ({ ...p, password: e.target.value }))}
                                placeholder="Új jelszó (opcionális)"
                                type="password"
                                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                              />
                              <input
                                value={String(
                                  editingUser.profile_picture ?? u.profile_picture ?? "",
                                )}
                                onChange={(e) =>
                                  setEditingUser((p) => ({
                                    ...p,
                                    profile_picture: e.target.value,
                                  }))
                                }
                                placeholder="Profilkép (URL)"
                                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                              />
                              <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-700/40 bg-slate-950/50 px-3 py-2">
                                <label className="text-xs font-semibold uppercase tracking-wide text-emerald-200/80">
                                  Admin
                                </label>
                                <input
                                  type="checkbox"
                                  checked={Boolean(editingUser.isadmin ?? u.isadmin)}
                                  onChange={(e) =>
                                    setEditingUser((p) => ({ ...p, isadmin: e.target.checked }))
                                  }
                                  className="h-4 w-4 accent-emerald-400"
                                />
                              </div>
                            </div>
                          ) : (
                            <>
                            <div className="flex items-center gap-3">
                              <div>
                                <img
                                  src={`${imageBaseUrl}/${u.profile_picture}`}
                                  alt={`${u.name} profilképe`}
                                  className="h-12 w-12 rounded-full object-cover border border-emerald-500/30"
                                />
                              </div>
                                <div className="text-sm font-semibold text-emerald-50">
                                  {u.name}
                                </div>
                                <div className="text-xs text-emerald-200/80">{u.email}</div>
                                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    ID: {u.id}
                                  </span>
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    Admin: {u.isadmin ? "igen" : "nem"}
                                  </span>
                            </div>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="flex gap-2">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => saveUserEdit(u.id)}
                                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/15 transition"
                              >
                                Mentés
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUserId(null);
                                  setEditingUser({});
                                }}
                                className="rounded-lg border border-emerald-700/50 bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
                              >
                                Mégse
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingUserId(u.id);
                                  setEditingUser({
                                    name: u.name,
                                    email: u.email,
                                    profile_picture: u.profile_picture,
                                    isadmin: Boolean(u.isadmin),
                                  });
                                }}
                                className="rounded-lg border border-emerald-700/50 bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
                              >
                                Szerkesztés
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteUser(u.id)}
                                className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-red-100 hover:bg-red-500/15 transition"
                              >
                                Törlés
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Categories */}
          <section className="rounded-2xl border border-emerald-700/40 bg-slate-950/70 backdrop-blur-xl shadow-xl shadow-emerald-900/30 overflow-hidden">
          <header className="p-6 border-b border-emerald-700/30">
            <h2 className="text-lg font-semibold text-emerald-50">Kategóriák</h2>
            <p className="text-xs text-emerald-200/80">
              Új kategória létrehozás, átnevezés, törlés.
            </p>
          </header>

          <div className="p-6 space-y-4">
            <div className="flex gap-3">
              <input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Új kategória neve"
                className="flex-1 rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <button
                type="button"
                onClick={createCategory}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-950 shadow-lg shadow-emerald-900/50 hover:bg-emerald-400 transition"
              >
                Létrehozás
              </button>
            </div>

            <div className="rounded-xl border border-emerald-700/30 overflow-hidden">
              <div className="max-h-130 overflow-auto divide-y divide-emerald-700/20">
                {categoriesLoading ? (
                  <div className="p-4 text-sm text-emerald-200/80">Betöltés…</div>
                ) : categories.length === 0 ? (
                  <div className="p-4 text-sm text-emerald-200/80">Nincs adat.</div>
                ) : (
                  categories.map((c) => (
                    <div key={c.id} className="p-4 flex items-center gap-3">
                      {editingCategoryId === c.id ? (
                        <input
                          value={editingCategoryName}
                          onChange={(e) => setEditingCategoryName(e.target.value)}
                          className="flex-1 rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                        />
                      ) : (
                        <div className="flex-1">
                          <div className="text-sm font-medium text-emerald-50">
                            {c.name}
                          </div>
                          <div className="text-xs text-emerald-300/70">ID: {c.id}</div>
                        </div>
                      )}

                      {editingCategoryId === c.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveCategoryEdit(c.id)}
                            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/15 transition"
                          >
                            Mentés
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryId(null);
                              setEditingCategoryName("");
                            }}
                            className="rounded-lg border border-emerald-700/50 bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
                          >
                            Mégse
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryId(c.id);
                              setEditingCategoryName(c.name);
                            }}
                            className="rounded-lg border border-emerald-700/50 bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
                          >
                            Szerkesztés
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCategory(c.id)}
                            className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-red-100 hover:bg-red-500/15 transition"
                          >
                            Törlés
                          </button>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

          {/* Courses */}
          <section className="rounded-2xl border border-emerald-700/40 bg-slate-950/70 backdrop-blur-xl shadow-xl shadow-emerald-900/30 overflow-hidden">
          <header className="p-6 border-b border-emerald-700/30">
            <h2 className="text-lg font-semibold text-emerald-50">Kurzusok</h2>
            <p className="text-xs text-emerald-200/80">
              Létrehozás, inline szerkesztés, törlés.
            </p>
          </header>

          <div className="p-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={newCourse.course_name}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, course_name: e.target.value }))
                }
                placeholder="Kurzus név"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newCourse.description}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Leírás"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newCourse.side_img}
                onChange={(e) => setNewCourse((p) => ({ ...p, side_img: e.target.value }))}
                placeholder="Side image (URL)"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newCourse.category_id}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, category_id: e.target.value }))
                }
                placeholder="Category ID"
                inputMode="numeric"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newCourse.owner_id}
                onChange={(e) =>
                  setNewCourse((p) => ({ ...p, owner_id: e.target.value }))
                }
                placeholder="Owner ID"
                inputMode="numeric"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <input
                value={newCourse.price}
                onChange={(e) => setNewCourse((p) => ({ ...p, price: e.target.value }))}
                placeholder="Ár"
                inputMode="decimal"
                className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newCourse.pay_interval}
                  onChange={(e) =>
                    setNewCourse((p) => ({ ...p, pay_interval: e.target.value }))
                  }
                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                >
                  <option value="month">Havi</option>
                  <option value="year">Éves</option>
                  <option value="once">Egyszeri</option>
                </select>
                <input
                  value={newCourse.max_level}
                  onChange={(e) =>
                    setNewCourse((p) => ({ ...p, max_level: e.target.value }))
                  }
                  placeholder="Max level"
                  inputMode="numeric"
                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={createCourse}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-950 shadow-lg shadow-emerald-900/50 hover:bg-emerald-400 transition"
                >
                  Kurzus létrehozás
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-700/30 overflow-hidden">
              <div className="max-h-130 overflow-auto divide-y divide-emerald-700/20">
                {coursesLoading ? (
                  <div className="p-4 text-sm text-emerald-200/80">Betöltés…</div>
                ) : courses.length === 0 ? (
                  <div className="p-4 text-sm text-emerald-200/80">Nincs adat.</div>
                ) : (
                  courses.map((c) => {
                    const isEditing = editingCourseId === c.id;

                    return (
                      <div key={c.id} className="p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            {isEditing ? (
                              <div className="grid gap-3 sm:grid-cols-2">
                                <input
                                  value={(editingCourse.course_name ?? c.course_name) as string}
                                  onChange={(e) =>
                                    setEditingCourse((p) => ({
                                      ...p,
                                      course_name: e.target.value,
                                    }))
                                  }
                                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                />
                                <input
                                  value={(editingCourse.description ?? c.description) as string}
                                  onChange={(e) =>
                                    setEditingCourse((p) => ({
                                      ...p,
                                      description: e.target.value,
                                    }))
                                  }
                                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                />
                                <input
                                  value={String(
                                    (editingCourse.category_id ?? c.category_id) as number,
                                  )}
                                  onChange={(e) =>
                                    setEditingCourse((p) => ({
                                      ...p,
                                      category_id: Number(e.target.value),
                                    }))
                                  }
                                  inputMode="numeric"
                                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                />
                                <input
                                  value={String((editingCourse.owner_id ?? c.owner_id) as number)}
                                  onChange={(e) =>
                                    setEditingCourse((p) => ({
                                      ...p,
                                      owner_id: Number(e.target.value),
                                    }))
                                  }
                                  inputMode="numeric"
                                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                />
                                <input
                                  value={String((editingCourse.price ?? c.price) as number)}
                                  onChange={(e) =>
                                    setEditingCourse((p) => ({
                                      ...p,
                                      price: Number(e.target.value),
                                    }))
                                  }
                                  inputMode="decimal"
                                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                />
                                <input
                                  value={(editingCourse.side_img ?? c.side_img ?? "") as string}
                                  onChange={(e) =>
                                    setEditingCourse((p) => ({
                                      ...p,
                                      side_img: e.target.value,
                                    }))
                                  }
                                  placeholder="Side image (URL)"
                                  className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                />
                                <div className="grid grid-cols-2 gap-3">
                                  <select
                                    value={String(
                                      (editingCourse.pay_interval ?? c.pay_interval) as string,
                                    )}
                                    onChange={(e) =>
                                      setEditingCourse((p) => ({
                                        ...p,
                                        pay_interval: e.target.value,
                                      }))
                                    }
                                    className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                  >
                                    <option value="month">Havi</option>
                                    <option value="year">Éves</option>
                                    <option value="once">Egyszeri</option>
                                  </select>
                                  <input
                                    value={String((editingCourse.max_level ?? c.max_level) as number)}
                                    onChange={(e) =>
                                      setEditingCourse((p) => ({
                                        ...p,
                                        max_level: Number(e.target.value),
                                      }))
                                    }
                                    inputMode="numeric"
                                    className="rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                                  />
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="text-sm font-semibold text-emerald-50">
                                  {c.course_name}
                                </div>
                                <div className="text-xs text-emerald-200/80 line-clamp-2">
                                  {c.description}
                                </div>
                                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    ID: {c.id}
                                  </span>
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    Category: {c.category_id}
                                  </span>
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    Owner: {c.owner_id}
                                  </span>
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    {c.price} / {c.pay_interval}
                                  </span>
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-100">
                                    Max: {c.max_level}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>

                          <div className="flex gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => saveCourseEdit(c.id)}
                                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/15 transition"
                                >
                                  Mentés
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCourseId(null);
                                    setEditingCourse({});
                                  }}
                                  className="rounded-lg border border-emerald-700/50 bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
                                >
                                  Mégse
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCourseId(c.id);
                                    setEditingCourse({
                                      course_name: c.course_name,
                                      description: c.description,
                                      category_id: c.category_id,
                                      owner_id: c.owner_id,
                                      price: c.price,
                                      pay_interval: c.pay_interval,
                                      max_level: c.max_level,
                                      side_img: c.side_img,
                                    });
                                  }}
                                  className="rounded-lg border border-emerald-700/50 bg-transparent px-3 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
                                >
                                  Szerkesztés
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteCourse(c.id)}
                                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-red-100 hover:bg-red-500/15 transition"
                                >
                                  Törlés
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
      </div>

      <div className="mt-6 flex justify-end">
        
        <button
          type="button"
          onClick={() => {
            void loadUsers();
            void loadCategories();
            void loadCourses();
          }}
          className="rounded-lg border border-emerald-700/50 bg-transparent px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
        >
          Frissítés
        </button>
      </div>
    </div>
  );
}
