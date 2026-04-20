"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function SessionClearOnMount() {
  const didRunRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (didRunRef.current) return;
    didRunRef.current = true;

    (async () => {
      try {
        await fetch("/api/session-clear", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });
      } catch {
        // Intentionally ignore errors: clearing session is best-effort.
      } finally {
        router.refresh();
      }
    })();
  }, [router]);

  return null;
}
