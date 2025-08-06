"use client";

import Link from "next/link";
import { Search, Settings, User, Book, Shield, Heart, LogIn, LogOut, UserCircle, Car, FileText, Users, Lock, RefreshCw } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile/mobile-nav";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
// NavigationMenu imports removidos - usando DropdownMenu simple
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { data: session, status } = useSession();

  const handleSignOut = async () => {
    try {
      console.log("🔐 Iniciando logout...");
      
      // Limpiar cualquier estado local si es necesario
      localStorage.removeItem('searchHistory');
      localStorage.removeItem('favorites');
      
      // Ejecutar logout de NextAuth
      await signOut({ 
        callbackUrl: "/",
        redirect: true 
      });
      
      console.log("✅ Logout completado");
    } catch (error) {
      console.error("❌ Error durante logout:", error);
      
      // Fallback: redirección manual
      window.location.href = "/";
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Logo */}
        <div className="flex items-center space-x-4">
          <Link href="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">M</span>
            </div>
            <span className="hidden font-bold sm:inline-block">Mandos Tech</span>
          </Link>
        </div>

        {/* Spacer para empujar todo a la derecha */}
        <div className="flex-1"></div>

        {/* Navigation y Actions juntos a la derecha */}
        <div className="flex items-center space-x-3">
          {/* Navigation Buttons Simples */}
          <div className="hidden md:flex items-center space-x-2">
            {/* Búsqueda */}
            <Button variant="ghost" size="sm" asChild>
              <Link href="/search" className="flex items-center space-x-2">
                <Search className="h-4 w-4" />
                <span>Búsqueda</span>
                {!session && (
                  <Lock className="h-3 w-3 text-muted-foreground" />
                )}
              </Link>
            </Button>
            
            {/* Glosario */}
            <Button variant="ghost" size="sm" asChild>
              <Link href="/glosario" className="flex items-center space-x-2">
                <Book className="h-4 w-4" />
                <span>Glosario</span>
              </Link>
            </Button>

            {/* Favoritos */}
            <Button variant="ghost" size="sm" asChild>
              <Link href="/favoritos" className="flex items-center space-x-2">
                <Heart className="h-4 w-4" />
                <span>Favoritos</span>
              </Link>
            </Button>

            {/* Admin Dropdown - Solo para administradores */}
            {session && session.user.role === "ADMINISTRADOR" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span>Admin</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="flex items-center">
                      <Shield className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/mandos" className="flex items-center">
                      <Car className="mr-2 h-4 w-4" />
                      Gestión de Mandos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/pdfs" className="flex items-center">
                      <FileText className="mr-2 h-4 w-4" />
                      Documentos PDF
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/usuarios" className="flex items-center">
                      <Users className="mr-2 h-4 w-4" />
                      Usuarios
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          
          {/* Actions */}
          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <MobileNav />
            
            {status === "loading" ? (
              <Button variant="ghost" size="icon" className="h-9 w-9" disabled>
                <User className="h-4 w-4 animate-pulse" />
              </Button>
            ) : session ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-9 px-3 space-x-2">
                    <UserCircle className="h-4 w-4" />
                    <span className="hidden sm:inline text-sm font-medium">
                      {session.user.name || session.user.email}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5 text-sm">
                    <div className="font-medium">{session.user.name}</div>
                    <div className="text-muted-foreground">{session.user.email}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Rol: {session.user.role === "ADMINISTRADOR" ? "Administrador" : "Técnico"}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/favoritos">
                      <Heart className="mr-2 h-4 w-4" />
                      Mis Favoritos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Configuración
                  </DropdownMenuItem>
                  {session.user.role === "ADMINISTRADOR" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin">
                          <Shield className="mr-2 h-4 w-4" />
                          Panel Admin
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/logout">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Cerrar Sesión (Forzado)
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="ghost" asChild>
                  <Link href="/auth/signin">
                    <LogIn className="h-4 w-4 mr-2" />
                    Iniciar Sesión
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}