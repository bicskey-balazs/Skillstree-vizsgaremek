import { GetSession } from "@/src/session/session";

const LARAVEL_BASE = process.env.LARAVEL_API_URL;

export async function TakeMembercount(courseId: number) {
    if (!LARAVEL_BASE) throw new Error("LARAVEL_API_URL nincs beállítva.");

    const session = await GetSession();
    if (!session.token) throw new Error("Nincs auth token (nem vagy bejelentkezve?).");

    const url = `${LARAVEL_BASE}/courses/${courseId}`;
    const auth = `Bearer ${session.token}`;

    // 1) GET jelenlegi membercount
    const getRes = await fetch(url, {
        method: "GET",
        headers: {
            Authorization: auth,
            accept: "application/json",
        },
        cache: "no-store",
    });
    if (!getRes.ok) throw new Error(`Kurzus lekérése sikertelen (${getRes.status}).`);

    const json = (await getRes.json()) as unknown;

    const extractNumber = (value: unknown): number | undefined => {
        if (typeof value === "number" && Number.isFinite(value)) return value;
        if (typeof value === "string" && value.trim()) {
            const n = Number(value);
            if (Number.isFinite(n)) return n;
        }
        return undefined;
    };

    const findMembercount = (node: unknown): number | undefined => {
        if (!node) return undefined;
        if (typeof node !== "object") return undefined;

        if (Array.isArray(node)) {
            // Ha véletlen lista, próbáljuk az első elemet.
            return node.length ? findMembercount(node[0]) : undefined;
        }

        const obj = node as Record<string, unknown>;

        // direkt mezők
        const direct = extractNumber(obj.membercount ?? obj.member_count);
        if (direct !== undefined) return direct;

        // tipikus Laravel Resource shape: { data: {...} }
        if (obj.data !== undefined) {
            const nested = findMembercount(obj.data);
            if (nested !== undefined) return nested;
        }

        // néha: { course: {...} }
        if (obj.course !== undefined) {
            const nested = findMembercount(obj.course);
            if (nested !== undefined) return nested;
        }

        return undefined;
    };

    const current = findMembercount(json);
    if (current === undefined) {
        throw new Error(
            "A kurzus GET válaszában nem található membercount/member_count mező, ezért nem növelem (különben 1-re írná).",
        );
    }

    const next = current - 1;

    // 2) PUT membercount - 1
    const putRes = await fetch(url, {
        method: "PUT",
        headers: {
            Authorization: auth,
            "content-type": "application/json",
            accept: "application/json",
        },
        body: JSON.stringify({ membercount: next }),
        cache: "no-store",
    });
    const putText = await putRes.text().catch(() => "");
    if (!putRes.ok) {
        throw new Error(
            `membercount növelése sikertelen (${putRes.status})${putText ? `: ${putText.slice(0, 200)}` : "."}`,
        );
    }

    return {
        current,
        next,
        putStatus: putRes.status,
        putBodySnippet: putText ? putText.slice(0, 200) : "",
    };
}

export async function isJoinded(courseId: number, userId: number): Promise<boolean> {
    if (!LARAVEL_BASE) throw new Error("LARAVEL_API_URL nincs beállítva.");

    const session = await GetSession();
    const headers: Record<string, string> = { accept: "application/json" };

    if (session.token) {
        headers.Authorization = `Bearer ${session.token}`;
    }

    const url = `${LARAVEL_BASE}/courses/${courseId}/users/${userId}`;
    const res = await fetch(url, { headers });

    // Ha nincs ilyen user_course_profile, a backend tipikusan 404-et ad.
    if (res.status === 404) return false;
    if (!res.ok) throw new Error("A felhasználó és kurzus kapcsolatának lekérése sikertelen.");

    
    return true;

}
