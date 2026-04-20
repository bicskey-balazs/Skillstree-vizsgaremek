"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useEffect } from "react";
import Navbar from "../../components/layout/Navbar";

export default function RegistrationPage() {
  const router = useRouter();
  
  // Standard Fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  
  // Image Upload State
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clean up memory when component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setProfilePicture(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError("");
    } else {
      setError("Kérlek, érvényes képfájlt válassz ki.");
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileChange(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (password !== passwordConfirm) return setError("A két jelszó nem egyezik.");
    if (password.length < 8){
      setError("A jelszónak legalább 8 karakter hosszúnak kell lennie!")
      return;
    }
    
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", username);
      formData.append("email", email);
      formData.append("password", password);
      // Laravel expects 1 or 0 for booleans in FormData usually
      formData.append("isadmin", "0"); 
      formData.append("coursecreatenumber", "3");

      if (profilePicture) {
        formData.append("profile_picture", profilePicture);
      }

      const response = await fetch("/api/registration", {
        method: "POST",
        headers: { "accept": "application/json" },
        body: formData, // Browser sets multipart/form-data automatically
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Hiba a regisztráció során.");
      }

      setSuccess("Sikeres regisztráció! Átirányítás...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-emerald-50">
      {/* <Navbar /> */}
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-emerald-950/40 border border-emerald-800 p-8 rounded-2xl backdrop-blur-md">
          <h1 className="text-2xl font-bold mb-6 text-center">Regisztráció</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Drag & Drop Zone */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Profilkép</label>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                className={`relative border-2 border-dashed rounded-xl p-4 transition-all flex flex-col items-center justify-center cursor-pointer
                  ${isDragging ? "border-emerald-400 bg-emerald-400/10" : "border-emerald-800 bg-emerald-900/20"}
                  ${previewUrl ? "py-2" : "py-8"}`}
              >
                <input 
                  type="file" 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                />
                
                {previewUrl ? (
                  <div className="text-center">
                    <img src={previewUrl} alt="Preview" className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-emerald-500" />
                    <p className="text-xs mt-2 text-emerald-300">Kattints vagy húzz ide másikat</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="text-3xl mb-2">📸</div>
                    <p className="text-sm">Húzd ide a képedet, vagy kattints a feltöltéshez</p>
                  </div>
                )}
              </div>
            </div>

            {/* Other Inputs */}
            <input type="text" data-cy="register-input-name" placeholder="Felhasználónév" required value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-emerald-900/50 border border-emerald-700 p-2 rounded-lg" />
            <input type="email" data-cy="register-input-email" placeholder="Email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-emerald-900/50 border border-emerald-700 p-2 rounded-lg" />
            <input type="password" data-cy="register-input-pwd" placeholder="Jelszó" required value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-emerald-900/50 border border-emerald-700 p-2 rounded-lg" />
            <input type="password" data-cy="register-input-pwdconfirm"  placeholder="Jelszó újra" required value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} className="w-full bg-emerald-900/50 border border-emerald-700 p-2 rounded-lg" />

            {error && <p data-cy="register-p-error" className="text-red-400 text-sm">{error}</p>}
            {success && <p data-cy="register-p-success" className="text-emerald-400 text-sm">{success}</p>}

            <button
              data-cy="register-btn-submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-500 text-emerald-950 font-bold py-2 rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Feltöltés..." : "Regisztráció"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}