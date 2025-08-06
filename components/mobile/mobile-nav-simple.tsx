"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Menu, X, Search, Book, Heart, Shield, Settings, LogOut, User, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function MobileNav() {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  if (!isOpen) {
    return (
      <div className="md:hidden">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-9 w-9"
          onClick={() => setIsOpen(true)}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="md:hidden">
      {/* Overlay */}
      <div 
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
        onClick={closeMenu}
      />
      
      {/* Side panel */}
      <div className="fixed right-0 top-0 z-50 h-full w-80 max-w-[calc(100vw-2rem)] bg-background border-l shadow-lg">
        <div className="flex flex-col h-full">
          
          {/* Header */}
          <div className="p-6 pb-4 border-b">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Mandos Tech</h2>
              <Button variant="ghost" size="icon" onClick={closeMenu}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            {/* User info */}
            {session ? (
              <div className="flex items-center space-x-3 pt-2">
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                  <User className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium text-sm">{session.user.name || session.user.email}</p>
                  <Badge variant="secondary" className="text-xs">
                    {session.user.role === "ADMINISTRADOR" ? "Admin" : "Técnico"}
                  </Badge>
                </div>
              </div>
            ) : (
              <div className="text-left pt-2">
                <p className="text-sm text-muted-foreground">No has iniciado sesión</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex-1 p-6 space-y-2 overflow-y-auto">
            
            {/* Búsqueda */}
            <Link 
              href="/search" 
              onClick={closeMenu}
              className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors"
            >
              <Search className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <span className="font-medium">Búsqueda</span>
                {!session && (
                  <div className="flex items-center mt-1">
                    <Lock className="h-3 w-3 text-muted-foreground mr-1" />
                    <span className="text-xs text-muted-foreground">Requiere login</span>
                  </div>
                )}
              </div>
            </Link>

            {/* Glosario */}
            <Link 
              href="/glosario" 
              onClick={closeMenu}
              className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors"
            >
              <Book className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">Glosario Técnico</span>
            </Link>

            {/* Favoritos */}
            <Link 
              href="/favoritos" 
              onClick={closeMenu}
              className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors"
            >
              <Heart className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">Favoritos</span>
            </Link>

            {/* Admin */}
            {session && session.user.role === "ADMINISTRADOR" && (
              <div className="space-y-2 pt-4">
                <div className="h-px bg-border" />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3">
                  Administración
                </p>
                
                <Link 
                  href="/admin" 
                  onClick={closeMenu}
                  className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Dashboard</span>
                </Link>

                <Link 
                  href="/admin/mandos" 
                  onClick={closeMenu}
                  className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors pl-6"
                >
                  <span className="font-medium">Gestión de Mandos</span>
                </Link>

                <Link 
                  href="/admin/usuarios" 
                  onClick={closeMenu}
                  className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors pl-6"
                >
                  <span className="font-medium">Usuarios</span>
                </Link>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t">
            {session ? (
              <div className="space-y-2">
                <Link 
                  href="/configuracion" 
                  onClick={closeMenu}
                  className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Configuración</span>
                </Link>
                
                <Button 
                  variant="ghost" 
                  className="w-full justify-start space-x-3 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    closeMenu();
                    // Logout logic here
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="text-sm">Cerrar Sesión</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Button asChild className="w-full" onClick={closeMenu}>
                  <Link href="/auth/signin">
                    Iniciar Sesión
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full" onClick={closeMenu}>
                  <Link href="/auth/signup">
                    Registrarse
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}