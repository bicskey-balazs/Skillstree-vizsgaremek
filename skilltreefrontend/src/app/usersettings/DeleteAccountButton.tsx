"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteAccountButton() {
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();

    const handleDelete = async () => {
        // 1. Ask for confirmation
        const confirmed = confirm(
            "Biztosan törölni szeretnéd a fiókodat? Ez a művelet végleges és nem vonható vissza!"
        );

        if (!confirmed) return;

        setIsDeleting(true);

        try {
            // 2. Call our Next.js API route
            const res = await fetch("/api/users/delete", {
                method: "DELETE",
            });

            if (res.status === 401) {
                router.push("/login");
                router.refresh();
                return;
            }

            if (res.ok) {
                alert("A fiókod sikeresen törölve lett.");
                
                // 3. LOGOUT & REDIRECT
                // Depending on your setup, you might need to hit your logout API here 
                // to clear the session cookie before redirecting.
                // Example: await fetch('/api/logout', { method: 'POST' });
                
                router.push("/login"); // Küldjük vissza a login oldalra
                router.refresh();
            } else {
                alert("Hiba történt a fiók törlése során.");
            }
        } catch (error) {
            alert("Szerver hiba történt.");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg border border-red-500/80 bg-transparent px-4 py-2 text-xs font-semibold uppercase tracking-wide text-red-100 hover:bg-red-600/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {isDeleting ? "Törlés folyamatban..." : "Fiók törlése"}
        </button>
    );
}