"use client";

import { useState } from "react";

interface PersonalDataFormProps {
  initialName: string;
  initialEmail: string;
}

export default function PersonalDataForm({ initialName, initialEmail }: PersonalDataFormProps) {
  // 1. Start these as empty strings so the faded placeholder shows up!
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 2. If they didn't type anything new, fallback to the current session values
    const finalName = name.trim() !== "" ? name : initialName;
    const finalEmail = email.trim() !== "" ? email : initialEmail;

    try {
      const res = await fetch("/api/users/update-details", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: finalName, email: finalEmail }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (res.ok) {
        window.location.reload();
      } else {
        alert("Hiba történt a mentés során.");
      }
    } catch (error) {
      console.error("Update error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6 pt-2 w-full">
      
      {/* 2-Column Grid just like the password section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        
        {/* Username Column */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-medium uppercase tracking-wide text-emerald-200/80">
            Felhasználónév
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={initialName || "pelda_felhasznalo"}
            className="w-full rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-700/60 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition"
          />
        </div>

        {/* Email Column */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-medium uppercase tracking-wide text-emerald-200/80">
            Email cím
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={initialEmail || "pelda@skilltree.hu"}
            className="w-full rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-700/60 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition"
          />
        </div>
        
      </div>

      {/* Buttons locked to the bottom right */}
      <div className="flex flex-row items-center gap-3 w-full">
        <button
          type="button"
          onClick={() => {
            setName("");
            setEmail("");
          }}
          className="rounded-lg border border-emerald-700/70 bg-transparent px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:bg-emerald-500/10 transition"
        >
          Mégse
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg border border-transparent bg-emerald-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-950 shadow-lg shadow-emerald-900/50 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-slate-950 transition disabled:opacity-50"
        >
          {loading ? "Mentés..." : "Változtatások mentése"}
        </button>
      </div>
      
    </form>
  );
}