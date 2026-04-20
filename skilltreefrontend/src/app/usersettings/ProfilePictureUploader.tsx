"use client";

import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

interface ProfilePictureUploaderProps {
  initialPicture: string;
  token: string;
}

export default function ProfilePictureUploader({ initialPicture, token }: ProfilePictureUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState(initialPicture);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;


    // 1. Show an instant preview to the user
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setIsUploading(true);

    // 2. Prepare the file for Laravel
    const formData = new FormData();
    formData.append("profile_picture", file);

    const apiUrl = "/api/users/profile_picture";

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }
      

      router.refresh();

      const data = await response.json();

    } catch (error) {
      console.error("Upload error:", error);
      setPreviewUrl(initialPicture);
      alert("Hiba történt a feltöltés során.");
    } finally {
      setIsUploading(false);
    }
  };



  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
      <div className="relative h-14 w-14 rounded-full bg-gradient-to-tr from-emerald-400 via-cyan-400 to-indigo-500 p-[2px] shadow-lg shadow-emerald-900/60">
        <div className="h-full w-full rounded-full bg-slate-950/90 flex items-center justify-center text-xl font-semibold text-emerald-100 overflow-hidden relative">
          <img src={previewUrl} alt="Profile" className="h-full w-full object-cover" />
          
          {/* Loading spinner overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
               <span className="h-4 w-4 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin"></span>
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 flex flex-col sm:flex-row gap-2 sm:items-center">
        <label 
          className={`inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-950 shadow-md shadow-emerald-900/40 transition ${isUploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-400 cursor-pointer'}`}
        >
          <span>{isUploading ? 'Feltöltés...' : 'Új kép feltöltése'}</span>
          <input 
            type="file" 
            accept="image/png, image/jpeg, image/webp" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
        <button
          type="button"
          disabled={isUploading}
          className="rounded-lg border border-emerald-700/70 bg-transparent px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition disabled:opacity-50"
          onClick={() => setPreviewUrl(initialPicture)} // Basic reset logic
        >
          Alapértelmezett visszaállítása
        </button>
      </div>
    </div>
  );
}