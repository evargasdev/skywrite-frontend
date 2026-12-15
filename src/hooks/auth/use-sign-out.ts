"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function useSignOut() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setError(null);
    setIsSigningOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setError("No se pudo cerrar la sesión.");
        return;
      }
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servicio de autenticación.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return { error, isSigningOut, signOut, clearError: () => setError(null) };
}
