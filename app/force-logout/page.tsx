"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

export default function ForceLogoutPage() {
  const handleForceLogout = async () => {
    try {
      await signOut({ 
        callbackUrl: "/auth/signin",
        redirect: true 
      });
    } catch (error) {
      console.error("Error en logout:", error);
      // Forzar recarga si falla
      window.location.href = "/auth/signin";
    }
  };

  useEffect(() => {
    // Auto-logout después de 2 segundos
    const timer = setTimeout(() => {
      handleForceLogout();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">🔄 Actualizando Sesión</h1>
        <p className="text-muted-foreground">
          Cerrando sesión para aplicar permisos de administrador...
        </p>
        <div className="flex justify-center space-x-4">
          <Button onClick={handleForceLogout} variant="destructive">
            🚪 Cerrar Sesión Ahora
          </Button>
          <Button 
            onClick={() => window.location.href = "/"}
            variant="outline"
          >
            🏠 Ir al Inicio
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Auto-logout en 2 segundos...
        </p>
      </div>
    </div>
  );
}