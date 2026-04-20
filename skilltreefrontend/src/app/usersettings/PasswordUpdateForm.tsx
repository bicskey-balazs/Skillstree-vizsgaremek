"use client";

import { useState } from "react";

export default function PasswordUpdateForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Basic frontend validation
    if (newPassword !== confirmPassword) {
      setMessage({ text: "Az új jelszavak nem egyeznek!", type: "error" });
      return;
    }

    if (newPassword.length < 8) {
      setMessage({ text: "Az új jelszónak legalább 8 karakternek kell lennie!", type: "error" });
      return;
    }

    setLoading(true);

    try {
      // We will create this Next.js API route next!
      const res = await fetch("/api/users/update-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          current_password: currentPassword,
          password: newPassword,
          password_confirmation: confirmPassword,
        }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (res.ok) {
        setMessage({ text: "Jelszó sikeresen frissítve!", type: "success" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        // Try to read Laravel's exact error message
        const errorData = await res.json();
        
        // Laravel puts validation errors inside an "errors" object
        if (errorData.errors) {
          // Grab the first error message it complains about
          const firstErrorKey = Object.keys(errorData.errors)[0];
          const firstErrorMessage = errorData.errors[firstErrorKey][0];
          setMessage({ text: firstErrorMessage, type: "error" });
        } else {
          setMessage({ text: "Hiba történt a mentés során.", type: "error" });
        }
      }
    } catch (error) {
      setMessage({ text: "Hálózati hiba történt.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pt-2">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="block text-xs font-medium uppercase tracking-wide text-emerald-200/80">
            Jelenlegi jelszó
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            placeholder="********"
            className="w-full rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium uppercase tracking-wide text-emerald-200/80">
            Új jelszó
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="Válassz egy erős jelszót"
            className="w-full rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium uppercase tracking-wide text-emerald-200/80">
            Új jelszó újra
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            placeholder="Írd be újra az új jelszót"
            className="w-full rounded-lg border border-emerald-700/70 bg-slate-950/80 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
          />
        </div>
      </div>

      {message && (
        <p className={`text-sm ${message.type === "success" ? "text-emerald-400" : "text-red-400"}`}>
          {message.text}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-emerald-950 shadow-lg shadow-emerald-900/50 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-slate-950 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Frissítés..." : "Jelszó frissítése"}
        </button>
      </div>
    </form>
  );
}