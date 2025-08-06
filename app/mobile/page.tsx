"use client";

import { useSession } from "next-auth/react";
import { MobileSearch } from "@/components/mobile/mobile-search";
import { MobileGestures } from "@/components/mobile/mobile-gestures";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Heart, Shield, BookOpen, Smartphone, Wifi, Zap } from "lucide-react";
import Link from "next/link";

export default function MobilePage() {
  const { data: session, status } = useSession();

  const handleRefresh = async () => {
    // Simular recarga de datos
    await new Promise(resolve => setTimeout(resolve, 1000));
    window.location.reload();
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <MobileGestures onRefresh={handleRefresh}>
      <div className="min-h-screen bg-background">
        
        {/* Header móvil */}
        <div className="bg-primary text-primary-foreground p-6 text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Smartphone className="h-6 w-6" />
            <h1 className="text-2xl font-bold">Mandos Tech Mobile</h1>
          </div>
          <p className="text-primary-foreground/80 text-sm">
            Experiencia optimizada para móviles
          </p>
        </div>

        {/* Búsqueda móvil */}
        <div className="bg-background">
          <MobileSearch />
        </div>

        {/* Funcionalidades móviles */}
        <div className="p-4 space-y-6">
          
          {/* Accesos rápidos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Accesos Rápidos</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" asChild className="h-16 flex-col space-y-1">
                  <Link href="/favoritos">
                    <Heart className="h-5 w-5" />
                    <span className="text-xs">Favoritos</span>
                  </Link>
                </Button>
                
                <Button variant="outline" asChild className="h-16 flex-col space-y-1">
                  <Link href="/glosario">
                    <BookOpen className="h-5 w-5" />
                    <span className="text-xs">Glosario</span>
                  </Link>
                </Button>
                
                {session && session.user.role === "ADMINISTRADOR" && (
                  <>
                    <Button variant="outline" asChild className="h-16 flex-col space-y-1">
                      <Link href="/admin">
                        <Shield className="h-5 w-5" />
                        <span className="text-xs">Dashboard</span>
                      </Link>
                    </Button>
                    
                    <Button variant="outline" asChild className="h-16 flex-col space-y-1">
                      <Link href="/admin/mandos">
                        <Search className="h-5 w-5" />
                        <span className="text-xs">Gestionar</span>
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Características móviles */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Smartphone className="h-5 w-5" />
                <span>Optimizado para Móvil</span>
              </CardTitle>
              <CardDescription>
                Funciones especiales para dispositivos táctiles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Lista de características */}
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary text-xs">📱</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Navegación Touch</h4>
                    <p className="text-xs text-muted-foreground">Menú hamburguesa y gestos optimizados</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary text-xs">🔍</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Búsqueda Adaptativa</h4>
                    <p className="text-xs text-muted-foreground">Resultados optimizados para pantallas pequeñas</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary text-xs">⬇️</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Pull to Refresh</h4>
                    <p className="text-xs text-muted-foreground">Desliza hacia abajo para actualizar</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Wifi className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Modo Offline</h4>
                    <p className="text-xs text-muted-foreground">Funciona sin conexión (próximamente)</p>
                    <Badge variant="secondary" className="text-xs mt-1">Próximamente</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Estado de la sesión */}
          {session && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Estado de la Sesión</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Usuario:</span>
                    <span className="font-medium">{session.user.name || session.user.email}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Rol:</span>
                    <Badge variant={session.user.role === "ADMINISTRADOR" ? "default" : "secondary"}>
                      {session.user.role === "ADMINISTRADOR" ? "Admin" : "Técnico"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Footer */}
          <div className="text-center py-8">
            <p className="text-xs text-muted-foreground">
              🚀 Desliza hacia abajo para actualizar
            </p>
          </div>
        </div>
      </div>
    </MobileGestures>
  );
}