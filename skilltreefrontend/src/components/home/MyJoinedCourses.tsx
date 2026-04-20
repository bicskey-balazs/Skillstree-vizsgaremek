import CourseTile from "@/src/components/home/CourseTile";
import type Course from "@/src/models/Course";
import { GetSession } from "@/src/session/session";
import { headers } from "next/headers";

function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.owner_id === "number" &&
    typeof v.category_id === "number" &&
    typeof v.course_name === "string" &&
    typeof v.description === "string" &&
    typeof v.membercount === "number" &&
    typeof v.max_level === "number" &&
    typeof v.price === "number" &&
    typeof v.pay_interval === "string"
  );
}

function normalizeJoinedCourses(json: unknown): Course[] {
  // Your upstream sometimes returns nested arrays: [[{...course}]]
  const root: unknown[] = Array.isArray(json)
    ? json
    : json && typeof json === "object" && !Array.isArray(json)
      ? (Array.isArray((json as Record<string, unknown>).data)
          ? ((json as Record<string, unknown>).data as unknown[])
          : [])
      : [];

  const flattened = root.flat(2);

  const extracted = flattened.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return item;
    const obj = item as Record<string, unknown>;
    return obj.course ?? item;
  });

  return extracted.filter(isCourse);
}

export default async function MyJoinedCourses() {
  const session = await GetSession();
  const userId = session.user?.id;
  const token = session.token;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";

  if (!host || !userId || !token) return null;

  const baseUrl = `${proto}://${host}`;
  const res = await fetch(`${baseUrl}/api/users/${userId}/in_courses`, {
    cache: "no-store",
    headers: {
      accept: "application/json",
      authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) return null;

  const json = (await res.json().catch(() => [])) as unknown;
  const courses = normalizeJoinedCourses(json);
  

  return (
    <section className="max-w-7xl mx-auto px-4 pt-10 pb-12">
      <h2 className="text-xl md:text-2xl font-semibold text-slate-100">Csatlakozott kurzusok</h2>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <CourseTile key={course.id} course={course} variant="joined" />
        ))}
      </div>
    </section>
  );
}
