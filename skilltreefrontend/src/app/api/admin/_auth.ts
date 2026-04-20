import { NextResponse } from "next/server";
import { GetSession } from "@/src/session/session";

export function toBearerAuth(token: string) {
  const trimmed = token.trim();
  if (!trimmed) return "";
  return trimmed.toLowerCase().startsWith("bearer ") ? trimmed : `Bearer ${trimmed}`;
}

export async function requireAdminSession() {
  const session = await GetSession();

  // Backward/compat: some flows may store token under session.user.token.
  if (!session.token || !String(session.token).trim()) {
    const compat = session as unknown as {
      user?: { token?: unknown };
      save?: () => Promise<void>;
    };
    const userToken = compat.user?.token;
    if (typeof userToken === "string" && userToken.trim()) {
      session.token = userToken;
      try {
        await compat.save?.();
      } catch {
        // ignore - best effort
      }
    }
  }

  if (!session.user) {
    return {
      session,
      error: NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
    };
  }

  if (!session.user.isadmin) {
    return {
      session,
      error: NextResponse.json({ message: "Forbidden" }, { status: 403 }),
    };
  }

  if (!session.token || !String(session.token).trim()) {
    return {
      session,
      error: NextResponse.json(
        { message: "Missing auth token in session" },
        { status: 401 },
      ),
    };
  }

  return { session, error: null as NextResponse | null };
}
