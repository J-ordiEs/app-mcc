"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, RefreshCw, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function ClearCachePage() {
  const [status, setStatus] = useState<'idle' | 'cleaning' | 'completed'>('idle');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const clearCache = async () => {
    setStatus('cleaning');
    setLogs([]);
    
    addLog('🧹 Iniciando limpieza de cache...');

    try {
      // Limpiar Service Worker
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        addLog(`📋 Encontrados ${registrations.length} Service Workers`);
        
        for (const registration of registrations) {
          await registration.unregister();
          addLog('🗑️ Service Worker desregistrado');
        }
      }

      // Limpiar cache
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        addLog(`🗂️ Encontrados ${cacheNames.length} caches`);
        
        for (const cacheName of cacheNames) {
          await caches.delete(cacheName);
          addLog(`🗑️ Cache eliminado: ${cacheName}`);
        }
      }

      // Limpiar storage
      try {
        localStorage.clear();
        sessionStorage.clear();
        addLog('🗑️ localStorage y sessionStorage limpiados');
      } catch (error) {
        addLog('⚠️ Error limpiando storage');
      }

      addLog('✅ Limpieza completada');
      setStatus('completed');

      // Redirigir después de 3 segundos
      setTimeout(() => {
        window.location.href = '/';
      }, 3000);

    } catch (error) {
      addLog(`❌ Error: ${error}`);
      setStatus('idle');
    }
  };

  return (
    <div className="container mx-auto py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Limpiar Cache y Service Worker
          </CardTitle>
          <CardDescription>
            Esta herramienta limpiará el cache del navegador, desregistrará el Service Worker 
            y limpiará el almacenamiento local para resolver problemas de autenticación.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={clearCache} 
            disabled={status === 'cleaning'}
            className="w-full"
          >
            {status === 'cleaning' ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Limpiando...
              </>
            ) : status === 'completed' ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                ¡Completado!
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-2" />
                Limpiar Cache
              </>
            )}
          </Button>

          {logs.length > 0 && (
            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-medium mb-2">Logs de limpieza:</h3>
              <div className="space-y-1 text-sm">
                {logs.map((log, index) => (
                  <div key={index} className="font-mono">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {status === 'completed' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800">
                ✅ Cache limpiado exitosamente. Serás redirigido a la página principal en unos segundos...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 