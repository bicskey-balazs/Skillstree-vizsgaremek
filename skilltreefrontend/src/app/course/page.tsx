import { GetSession } from "@/src/session/session";
import { redirect } from "next/navigation";
import TextChannel from "@/src/models/TextChannel";
import CoursePanel, { CourseTableRow } from "../../components/course/CoursePanel";
import User from "@/src/models/User";

export const dynamic = "force-dynamic";
export const revalidate = 0;



export default async function CoursePage() {
	const session = await GetSession(); // Ez a sor csak akkor fut le, ha a user autentikált, különben átirányít a login oldalra. Így biztosíthatjuk, hogy a course oldal csak bejelentkezett userek számára elérhető.

if(session.activecourseid == undefined || session.activecourseid === null || session.token == undefined || session.token === null) {
	redirect("/"); // Ha nincs aktív kurzus ID a session-ben, visszairányítjuk a főoldalra.
}


const activeCourseId = session.activecourseid;

const LARAVEL_BASE = process.env.LARAVEL_API_URL;
if (!LARAVEL_BASE) {
	throw new Error("LARAVEL_API_URL is not defined in environment variables");
}

const courseResponse = await fetch(`${LARAVEL_BASE}/courses/${activeCourseId}`, {
	method: "GET",
	headers: {
		accept: "application/json",
		Authorization: `Bearer ${session.token ?? ""}`,
	},
	cache: "no-store",
});

if (!courseResponse.ok) {
	throw new Error(`Failed to fetch course with id ${activeCourseId}: ${courseResponse.statusText}`);
}

const courseData: CourseTableRow = await courseResponse.json();




const channelResponse = await fetch(`${LARAVEL_BASE}/courses/${activeCourseId}/text_channels`, {
	method: "GET",
	headers: {
		accept: "application/json",
		Authorization: `Bearer ${session.token ?? ""}`,
	},
	cache: "no-store",
});

if (!channelResponse.ok) {
	if(channelResponse.status === 401) {
		redirect("/login");
	}
	throw new Error(`Failed to fetch text channels for course with id ${activeCourseId}: ${channelResponse.statusText}`);
}

const normalizeTextChannels = (payload: unknown): TextChannel[] => {
	if (Array.isArray(payload)) return payload as TextChannel[];
	if (payload && typeof payload === "object") {
		const maybePayload = payload as Record<string, unknown>;
		const data = maybePayload.data;
		if (Array.isArray(data)) return data as TextChannel[];
		if (typeof maybePayload.id === "number") return [payload as TextChannel];
	}
	return [];
};

const channelsPayload: unknown = await channelResponse.json();
const channels: TextChannel[] = normalizeTextChannels(channelsPayload);

console.log("Fetched channels payload:", channelsPayload);
console.log("Normalized channels:", channels);

 
const membersResponse = await fetch(`${LARAVEL_BASE}/courses/${activeCourseId}/users`, {
	method: "GET",
	headers: {
		accept: "application/json",
		Authorization: `Bearer ${session.token ?? ""}`,
	},
	cache: "no-store",
});
if(!membersResponse.ok) {
	if(membersResponse.status === 401) {
		redirect("/login");
	}
	throw new Error(`Failed to fetch members for course with id ${activeCourseId}: ${membersResponse.statusText}`);
}

const membersData: User[] = await membersResponse.json();
	return (
		<div className="min-h-screen bg-linear-to-br from-emerald-100/10 to-[#0a0f1d]">
			<CoursePanel
				course={courseData}
				fullscreenChat
				channels={channels}
				
				members={membersData}
				// subCourses={subCourses}
				// subcourseLessons={subcourseLessons}
			/>
		</div>
	);
}
