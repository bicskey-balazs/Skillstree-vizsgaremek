

import Category from "@/src/models/Category";
import React from "react";
import CategoryButton from "./CategoryButton";
import { headers } from "next/headers";
import SearchBar from "./SearchBar";


export default async function SearchSection() {
  
  let categories: Category[] = [];
try{
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";

  if (!host) {
    throw new Error("A host fejléc nem elérhető.");
  }


  const res = await fetch(`${proto}://${host}/api/categories`, {
    method: "GET",
    headers: {
      accept: "application/json",
    },
  });
  console.log("Categories API response:", res);
if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }

      const json: unknown = await res.json().catch(() => null);
      const rawCategories: unknown[] = Array.isArray(json)
        ? json
        : json && typeof json === "object" && Array.isArray((json as { data?: unknown }).data)
          ? ((json as { data: unknown[] }).data)
          : [];

      categories = rawCategories
        .map((c) => {
          if (!c || typeof c !== "object") return null;
          const obj = c as Record<string, unknown>;

          const id = typeof obj.id === "number" ? obj.id : Number(obj.id);
          const nameValue =
            (typeof obj.name === "string" && obj.name.trim())
              ? obj.name.trim()
              : (typeof obj.category_name === "string" && obj.category_name.trim())
                ? obj.category_name.trim()
                : "";

          if (!Number.isFinite(id) || !nameValue) return null;

          const createdAt = obj.created_at
            ? new Date(String(obj.created_at))
            : new Date(0);
          const updatedAt = obj.updated_at
            ? new Date(String(obj.updated_at))
            : new Date(0);

          return {
            id,
            name: nameValue,
            created_at: createdAt,
            updated_at: updatedAt,
          } as Category;
        })
        .filter((c): c is Category => c !== null);
}
catch(error){
  console.error("Failed to fetch categories:", error);
}
  
  // const tags = [
  //   "Fun", "Moderation", "Utility", "Music", "Economy", 
  //   "Social", "Game", "Meme", "Leveling", "Anime"
  // ];


  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-12 mt-10">
      
      
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">
        Explore Communities
      </h2>

    <SearchBar/>

    
      <div className="flex flex-wrap gap-3">
        {categories.map((category) => (
          <CategoryButton category={category} key={category.id} />
        ))}
      </div>

    </section>
  );
}