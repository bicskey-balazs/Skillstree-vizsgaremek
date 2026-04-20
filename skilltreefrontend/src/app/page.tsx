

import Navbar from "../components/layout/Navbar";
import Hero from "../components/home/Hero";
import SearchSection from "../components/home/SearchSection";
import FeaturedCourses from "../components/home/FeaturedCourses";
import { GetSession } from "../session/session";
import MyCourses from "../components/home/MyCourses";
import MyJoinedCourses from "../components/home/MyJoinedCourses";
import SessionClearOnMount from "../components/home/SessionClearOnMount";
import { redirect } from "next/navigation";

type HomeProps = {
  searchParams?: Promise<{
    category_id?: string | string[];
    category?: string | string[];
    q?: string | string[];
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const session = await GetSession();
  if (session.user && !session.token) {
    redirect("/login");
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  const categoryIdRaw = resolvedSearchParams?.category_id;
  const categoryIdString = Array.isArray(categoryIdRaw)
    ? categoryIdRaw[0]
    : categoryIdRaw;
  const categoryId = categoryIdString ? Number(categoryIdString) : undefined;

  const qRaw = resolvedSearchParams?.q;
  const q = Array.isArray(qRaw) ? qRaw[0] : qRaw;

  const categoryRaw = resolvedSearchParams?.category;
  const category = Array.isArray(categoryRaw) ? categoryRaw[0] : categoryRaw;


  return (
    <div className="bg-linear-to-br from-emerald-100/10 to-[#0a0f1d]">
    <SessionClearOnMount />
    <Navbar username={session.user?.name || null} imageLink={session.user?.profile_picture || null} isadmin={session.user?.isadmin || false} coursecreatenumber={session.user?.coursecreatenumber || null} userId={session.user?.id || null} />

    <Hero />
    <MyCourses />
    <MyJoinedCourses />
    <SearchSection />
    <FeaturedCourses
      categoryId={Number.isFinite(categoryId) ? categoryId : undefined}
      category={category}
      searchName={q}
    />
   
    
    </div>
  );
}
