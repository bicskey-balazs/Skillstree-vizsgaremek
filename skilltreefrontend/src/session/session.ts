
import { SessionOptions, getIronSession } from "iron-session";
import { cookies } from "next/headers";

export const SOptions: SessionOptions = {
  cookieName: "auth_session",
  password: process.env.SESSION_PWD!,
  ttl: 60 * 60 * 24,
  cookieOptions: {
    // secure: process.env.NODE_ENV !== "development",
    secure: false, // Set to false for development; ensure to set to true in production with HTTPS
  },
};

export type AppSession = {
  user?: {
    id: number;
    profile_picture: string ;
    password: string ;
    email: string ;
    name: string ;
    role: string ;
    created_at: Date ;
    updated_at: Date ;
    isadmin: boolean ;
    coursecreatenumber: number ;
    

  };
  token?: string;
  error?: { text?: string };
  activecourseid?: number;
  activecourseownerid?: number;
  activetextchannelid?: number;
  activesubcourseid?: number;
  activelessonid?: number;
  
  
};

export async function GetSession() {
  const CookieStore = await cookies();
  const session = await getIronSession<AppSession>(CookieStore, SOptions);

  return session;
}