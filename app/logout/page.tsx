'use client';

import { useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, RefreshCw } from 'lucide-react';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        console.log('🔐 Ejecutando logout forzado...');
        
        // Limpiar localStorage
        if (typeof window !== 'undefined') {
          localStorage.clear();
          sessionStorage.clear();
        }
        
        // Ejecutar logout de NextAuth
        await signOut({ 
          callbackUrl: '/',
          redirect: false 
        });
        
        console.log('✅ Logout completado, redirigiendo...');
        
        // Redirección manual después de un breve delay
        setTimeout(() => {
          router.push('/');
        }, 1000);
        
      } catch (error) {
        console.error('❌ Error en logout:', error);
        
        // Fallback: redirección inmediata
        router.push('/');
      }
    };

    performLogout();
  }, [router]);

  const handleManualLogout = () => {
    // Limpiar todo manualmente
    if (typeof window !== 'undefined') {
      localStorage.clear();
      sessionStorage.clear();
      
      // Eliminar cookies de NextAuth
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
    }
    
    // Redirección inmediata
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto">
          <LogOut className="h-6 w-6 mx-auto mt-3" />
        </div>
        
        <div>
          <h1 className="text-2xl font-bold mb-2">Cerrando Sesión</h1>
          <p className="text-muted-foreground mb-6">
            Limpiando datos de sesión y redirigiendo...
          </p>
        </div>
        
        <div className="space-y-3">
          <Button 
            onClick={handleManualLogout}
            variant="outline"
            className="w-full"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Cerrar Sesión Manualmente
          </Button>
          
          <Button 
            onClick={() => router.push('/')}
            variant="ghost"
            className="w-full"
          >
            Ir al Inicio
          </Button>
        </div>
      </div>
    </div>
  );
} 