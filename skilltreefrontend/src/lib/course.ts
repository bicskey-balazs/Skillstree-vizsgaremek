
import Course from "../models/Course";

export async function fetchCoursesByOwner(userId: number): Promise<Course[]> {
  try {
    const res = await fetch('/api/courses', {
      method: "GET",
      headers: { accept: "application/json" },
    });

    if (res.status === 401) {
      // Client-side: hard redirect so we don't keep rendering unauthorized UI.
      if (typeof window !== "undefined") {
        window.location.href = "/login";
        return [];
      }

      // Server-side (Server Components): trigger Next.js redirect.
      const nav = await import("next/navigation");
      nav.redirect("/login");
    }

    if (!res.ok) throw new Error(`API error: ${res.status}`);

    const data: Course[] = await res.json();
    
    // Cast the unknown data to your interface type
    const ownerCourses: Course[] = [];
    if(!data || !Array.isArray(data)) {
        return [];
    }
    data.forEach(course => {
        if(course.owner_id === userId) {
            ownerCourses.push(course);
        }
    })

    return ownerCourses;

  } catch (error) {
    // Don't swallow Next.js redirect errors on the server.
    const digest = (error as any)?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("Failed to fetch courses:", error);
    return [];
  }
}