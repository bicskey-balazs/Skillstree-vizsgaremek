"use client";

import Category from "@/src/models/Category";
import React from "react";
import { useRouter, useSearchParams } from "next/navigation";

type CategoryButtonProps = {
  category: Category;
};

export default function CategoryButton({ category }: CategoryButtonProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleClick() {
    const next = new URLSearchParams(searchParams.toString());
    // Home page uses `q` as the search term param
    next.set("q", "*");

    const categoryName =
      typeof category.name === "string" ? category.name.trim() : "";
    if (categoryName) {
      next.set("category", categoryName);
    } else {
      next.delete("category");
    }

    router.push(`/?${next.toString()}`);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="bg-[#1c1a24] hover:bg-[#2a2736] text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5"
    >
      <span className="text-[#3ff4b8]">#</span> {category.name}
    </button>
  );
}
