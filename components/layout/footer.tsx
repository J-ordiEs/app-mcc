import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-8 md:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">M</span>
              </div>
              <span className="font-bold">Mandos Tech</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Gestión inteligente de documentación técnica para mandos de coche.
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Navegación</h4>
            <div className="space-y-2 text-sm">
              <Link
                href="/search"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Búsqueda
              </Link>
              <Link
                href="/glosario"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Glosario
              </Link>
              <Link
                href="/admin"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Administración
              </Link>
            </div>
          </div>

          {/* Support */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Soporte</h4>
            <div className="space-y-2 text-sm">
              <Link
                href="/help"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Ayuda
              </Link>
              <Link
                href="/docs"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Documentación
              </Link>
              <Link
                href="/contact"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Contacto
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Legal</h4>
            <div className="space-y-2 text-sm">
              <Link
                href="/privacy"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Privacidad
              </Link>
              <Link
                href="/terms"
                className="block text-muted-foreground hover:text-foreground transition-colors"
              >
                Términos
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-muted-foreground">
              © 2024 Mandos Tech. Todos los derechos reservados.
            </p>
            <p className="text-sm text-muted-foreground">
              Construido con Next.js y Tailwind CSS
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}