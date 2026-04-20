import CourseBuilderPanel from '@/src/components/coursebuilder/CourseBuilderPanel';
import Navbar from '@/src/components/layout/Navbar';
import { fetchCoursesByOwner } from '@/src/lib/course';
import { GetSession } from '@/src/session/session';
import { redirect } from "next/navigation";
import React from 'react'
    
export default async function CourseBuilderPage() {

    const session = await GetSession();
    const userCourseNumber = (await fetchCoursesByOwner(session.user?.id || -1)).length;

     const token =
        session.token ??
        (session as unknown as { user?: { token?: unknown } }).user?.token;
    
      if (!session.user) {
        redirect("/login");
      }
     
      if (session.user.coursecreatenumber < 1 || session.user.coursecreatenumber === undefined || userCourseNumber >= session.user.coursecreatenumber) {
        
        redirect("/");
      }
    
    
      // If token is missing/cleared (often happens after expiry), treat as unauthorized.
      if (!token || !String(token).trim()) {
    
        redirect("/login");
      }
  return (
     <>
     
         <Navbar username={session.user?.name || null} imageLink={session.user?.profile_picture || null} isadmin={session.user?.isadmin || false} coursecreatenumber={session.user?.coursecreatenumber || null} userId={session.user?.id || null} />
    <CourseBuilderPanel userid={session.user!.id} courseNumber={session.user?.coursecreatenumber} token={String(token)}/>
     </>
  )
}
