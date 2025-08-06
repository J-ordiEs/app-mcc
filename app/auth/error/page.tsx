"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const errorMessages = {
  Configuration: "Hay un problema con la configuración del servidor.",
  AccessDenied: "No tienes permisos para acceder a este recurso.",
  Verification: "El token de verificación ha expirado o es inválido.",
  Default: "Ha ocurrido un error durante la autenticación.",
  CredentialsSignin: "Las credenciales proporcionadas son incorrectas.",
  EmailCreateAccount: "No se pudo crear la cuenta con este email.",
  OAuthCreateAccount: "No se pudo crear la cuenta con el proveedor OAuth.",
  EmailSignin: "No se pudo enviar el email de inicio de sesión.",
  OAuthSignin: "No se pudo iniciar sesión con el proveedor OAuth.",
  OAuthCallback: "Error durante el callback de OAuth.",
  OAuthAccountNotLinked: "Esta cuenta no está vinculada a tu perfil.",
  SessionRequired: "Debes estar autenticado para acceder a esta página.",
};

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") as keyof typeof errorMessages;

  const errorMessage = errorMessages[error] || errorMessages.Default;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle className="text-2xl">Error de Autenticación</CardTitle>
          <CardDescription>
            {errorMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
            <strong>Código de error:</strong> {error || "Unknown"}
          </div>
          
          <div className="space-y-2">
            <Button asChild className="w-full">
              <Link href="/auth/signin">
                Intentar de nuevo
              </Link>
            </Button>
            
            <Button variant="outline" asChild className="w-full">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver al inicio
              </Link>
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            Si el problema persiste, contacta al administrador del sistema.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}