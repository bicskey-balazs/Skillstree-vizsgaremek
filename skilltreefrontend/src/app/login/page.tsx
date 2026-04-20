"use client";

import Link from "next/link";
import Navbar from "../../components/layout/Navbar";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default  function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    setIsSubmitting(true);

    try{
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "accept": "application/json",
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const text = await response.text();
      const data = (() => {
        if (!text) return null as unknown;
        try {
          return JSON.parse(text) as unknown;
        } catch {
          return { message: text } as unknown;
        }
      })();

      if (!response.ok) {
        const msg =
          data &&
          typeof data === "object" &&
          "message" in data &&
          typeof (data as { message?: unknown }).message === "string"
            ? (data as { message: string }).message
            : "Hiba történt a bejelentkezés során.";
        setError(msg || "Hiba történt a bejelentkezés során.");
      } else {
        setSuccess("Sikeres bejelentkezés!");
        
        

        setTimeout(() => {
          router.push("/");
        }, 1200)
        
      }
    } catch (error) {
      setError("Hiba történt a bejelentkezés során.");
    } finally {
      setIsSubmitting(false);
    }
  }


  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-100/10 to-[#0a0f1d] flex flex-col">
      {/* <Navbar /> */}

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-emerald-950/70 border border-emerald-700/60 rounded-2xl shadow-2xl shadow-emerald-900/40 backdrop-blur-md p-8 space-y-8">
          <header className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-emerald-50">
              Üdv újra a SkillTree-n!
            </h1>
            <p className="text-sm text-emerald-200/80">
              Lépj be a fiókodba, és folytasd a tanulást ott, ahol abbahagytad.
            </p>
          </header>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-emerald-100">
                Email cím
              </label>
              <input
                data-cy="login-input-email"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-emerald-700/70 bg-emerald-900/60 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                placeholder="pelda@skilltree.hu"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-emerald-100">
                Jelszó
              </label>
              <input
                data-cy="login-input-pwd"
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-emerald-700/70 bg-emerald-900/60 px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition"
                placeholder="********"
              />
            </div>
            <div>
             <span className="text-red-500 text-sm" data-cy="login-p-error">{error}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-emerald-200/80">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-emerald-700/70 bg-emerald-900/60 text-emerald-400 focus:ring-emerald-400"
                />
                <span>Emlékezz rám</span>
              </label>

              <button
                type="button"
                className="text-emerald-300 hover:text-emerald-100 hover:underline underline-offset-2 transition"
              >
                Elfelejtett jelszó?
              </button>
            </div>

            <button
              type="submit"
              data-cy="login-button-submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-900/40 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-emerald-950 transition"
            >
              Bejelentkezés
            </button>
          </form>

          <p className="text-center text-xs text-emerald-200/80">
            Még nincs fiókod?{" "}
            <Link
              href="/registration"
              className="font-medium text-emerald-300 hover:text-emerald-100 hover:underline underline-offset-2 transition"
            >
              Regisztrálj most!
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
