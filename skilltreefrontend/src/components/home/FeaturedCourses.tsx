import React from 'react';
import CourseCard from './CourseCard';
import CourseWithCategory from '@/src/models/complex/CourseWithCategory';
import { headers } from 'next/headers';

type FeaturedCoursesProps = {
  categoryId?: number;
  category?: string;
  searchName?: string;
};

export default async function FeaturedCourses({ categoryId, category, searchName }: FeaturedCoursesProps) {

  let courses: CourseWithCategory[] = [];
    let errorMessage = "";
  
    try {
      const h = await headers();
      const host = h.get("x-forwarded-host") ?? h.get("host");
      const proto = h.get("x-forwarded-proto") ?? "http";
  
      if (!host) {
        throw new Error("A host fejléc nem elérhető.");
      }

      const baseUrl = `${proto}://${host}`;

      const nameParam = searchName?.trim() ? searchName.trim() : "all";
      const categoryParam = category?.trim()
        ? category.trim()
        : Number.isFinite(categoryId)
          ? String(categoryId)
          : "all";

      const url = nameParam !== "all" || categoryParam !== "all"
        ? new URL(
            `${baseUrl}/api/courses/search/${encodeURIComponent(nameParam)}/${encodeURIComponent(categoryParam)}`,
          )
        : new URL(`${baseUrl}/api/courses`);
  
      const res = await fetch(url.toString(), {
        cache: "no-store",
        headers: {
          accept: "application/json",
        },
      });
  
      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }
  
      const json = await res.json().catch(() => null);
      courses = (json && (json.data ?? json)) || [];
    } catch (err) {
      console.error("Failed to load courses:", err);
      errorMessage = err instanceof Error ? err.message : "Ismeretlen hiba történt.";
      courses = [];
    }
  return (
    <section className="relative w-full min-h-screen bg-[#0a0f1d] pt-32 pb-24 px-4 overflow-hidden">
      
     
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none rotate-180">
        <svg 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none" 
          className="w-full h-[40px] md:h-[60px]"
        >
         
          <path 
            d="M0,120 C80,100 240,60 600,80 C960,100 1120,60 1200,80 L1200,120 Z" 
            className="fill-[#22463b3a]" 
          ></path>
        </svg>
      </div>

      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-blue-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {courses.map((c) => (
         
       
          <CourseCard key={c.id} course={c} />
          ))}

        </div>
      </div>
    </section>
  );
}