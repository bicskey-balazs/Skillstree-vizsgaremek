"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react'

export default function SearchBar() {

    const router = useRouter();
      const searchParams = useSearchParams();
      const [searchTerm, setSearchTerm] = React.useState("");

 function handleClick() {
    const next = new URLSearchParams(searchParams.toString());
    // Home page uses `q` as the search term param
    const urlName = searchTerm || "*";
    
      next.set("q", urlName);
    

    
      next.set("category", "*");
   
     

    router.push(`/?${next.toString()}`);
  
}

  return (
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input 
          type="text" 
          placeholder="Search for communities..." 
          className="flex-1 bg-[#1c1a24] text-gray-200 placeholder-gray-500 px-6 py-4 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-[#3ff4b8] transition-all"
          onChange={(event) => setSearchTerm(event.target.value)} onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {if(e.key == "Enter"){
            e.preventDefault();
            handleClick();
          }}}
        />
        
        <button className="bg-[#3ff484] hover:bg-[#1de185] text-white px-8 py-4 rounded-xl flex items-center justify-center transition-colors active:scale-95 cursor-pointer" onClick={handleClick}>
         
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        </button>
      </div>    
  )
}
