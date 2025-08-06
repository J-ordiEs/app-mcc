"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, Search, Book, Heart, Shield, Settings, LogOut, User, Lock, ChevronRight, Users, FileText, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function MobileNav() {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Prevenir scroll del body cuando el menú está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const closeMenu = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsAnimating(false);
    }, 200);
  };

  const openMenu = () => {
    setIsOpen(true);
  };

  if (!isOpen) {
    return (
      <div className="md:hidden">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-9 w-9 text-primary hover:text-primary hover:bg-primary/10 transition-all duration-200"
          onClick={openMenu}
        >
          <Menu className="h-4 w-4" />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="md:hidden">
      {/* Overlay con animación */}
      <div 
        className={`fixed inset-0 z-50 bg-black/30 backdrop-blur-sm transition-opacity duration-200 ${
          isAnimating ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={closeMenu}
      />
      
      {/* Dropdown-style panel */}
      <div className={`fixed right-4 top-16 z-50 w-64 bg-popover text-popover-foreground rounded-md border shadow-md transition-all duration-200 ${
        isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}>
        
        {/* User info section */}
        {session ? (
          <>
            <div className="px-3 py-2 text-sm">
              <div className="font-medium">{session.user.name}</div>
              <div className="text-muted-foreground">{session.user.email}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Rol: {session.user.role === "ADMINISTRADOR" ? "Administrador" : "Técnico"}
              </div>
            </div>
            <div className="bg-border -mx-1 my-1 h-px" />
          </>
        ) : (
          <>
            <div className="px-3 py-2 text-sm">
              <div className="font-medium">No has iniciado sesión</div>
              <div className="text-xs text-muted-foreground mt-1">
                Inicia sesión para acceder a todas las funciones
              </div>
            </div>
            <div className="bg-border -mx-1 my-1 h-px" />
          </>
        )}

        {/* Navigation items */}
        <div className="p-1">
          {/* Búsqueda */}
          <Link 
            href="/search" 
            onClick={closeMenu}
            className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <Search className="mr-2 h-4 w-4" />
            Búsqueda
            {!session && (
              <Lock className="ml-auto h-3 w-3 text-muted-foreground" />
            )}
          </Link>

          {/* Glosario */}
          <Link 
            href="/glosario" 
            onClick={closeMenu}
            className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <Book className="mr-2 h-4 w-4" />
            Glosario Técnico
          </Link>

          {/* Favoritos */}
          <Link 
            href="/favoritos" 
            onClick={closeMenu}
            className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <Heart className="mr-2 h-4 w-4" />
            Mis Favoritos
          </Link>

          {/* Separator */}
          <div className="bg-border -mx-1 my-1 h-px" />

          {/* Configuración */}
          <Link 
            href="/configuracion" 
            onClick={closeMenu}
            className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <Settings className="mr-2 h-4 w-4" />
            Configuración
          </Link>

          {/* Admin section */}
          {session && session.user.role === "ADMINISTRADOR" && (
            <>
              <div className="bg-border -mx-1 my-1 h-px" />
              <Link 
                href="/admin" 
                onClick={closeMenu}
                className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
              >
                <Shield className="mr-2 h-4 w-4" />
                Panel Admin
              </Link>
            </>
          )}

          {/* Separator */}
          <div className="bg-border -mx-1 my-1 h-px" />

          {/* Logout */}
          <button
            onClick={() => {
              closeMenu();
              signOut({ callbackUrl: "/" });
            }}
            className="focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none w-full text-left [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </button>
        </div>

        {/* Login buttons for non-authenticated users */}
        {!session && (
          <>
            <div className="bg-border -mx-1 my-1 h-px" />
            <div className="p-2 space-y-1">
              <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" onClick={closeMenu}>
                <Link href="/auth/signin">
                  Iniciar Sesión
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full border-primary text-primary hover:bg-primary/5" onClick={closeMenu}>
                <Link href="/auth/signup">
                  Registrarse
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}