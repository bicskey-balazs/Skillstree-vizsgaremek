import { redirect } from "next/navigation";
import AdminPanel from "@/src/components/admin/AdminPanel";
import { GetSession } from "@/src/session/session";
import Navbar from "@/src/components/layout/Navbar";

export default async function AdminSettingsPage() {
  const session = await GetSession();

  const token =
    session.token ??
    (session as unknown as { user?: { token?: unknown } }).user?.token;

  if (!session.user) {
    redirect("/login");
  }
  if (!session.token) {
    redirect("/login");
  }

  if (!session.user.isadmin) {
    redirect("/login");
  }

  // If token is missing/cleared (often happens after expiry), treat as unauthorized.
  if (!token || !String(token).trim()) {

    redirect("/login");
  }

  return (
  <>
  
      <Navbar username={session.user?.name || null} imageLink={session.user?.profile_picture || null} isadmin={session.user?.isadmin || false} coursecreatenumber={session.user?.coursecreatenumber || null} userId={session.user?.id || null} />
  <AdminPanel userId={session.user?.id} />;
  </>
  );
}
