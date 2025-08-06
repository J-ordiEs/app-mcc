import Link from "next/link";
import { Search, Book, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative px-6 lg:px-8">
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              Gestión Inteligente de{" "}
              <span className="text-primary">Mandos de Coche</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Centraliza, busca y consulta toda la documentación técnica de mandos de coche 
              de forma rápida y precisa. Elimina la búsqueda manual en PDFs dispersos.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button asChild size="lg">
                <Link href="/search">
                  <Search className="mr-2 h-4 w-4" />
                  Buscar Mandos
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/glosario">
                  <Book className="mr-2 h-4 w-4" />
                  Ver Glosario
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32 bg-muted/50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Funcionalidades Principales
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Todo lo que necesitas para gestionar la documentación técnica de mandos
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-foreground">
                  <Search className="h-5 w-5 flex-none text-primary" />
                  Búsqueda Avanzada
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-muted-foreground">
                  <p className="flex-auto">
                    Encuentra mandos por marca, modelo, año, chip, compatibilidad o cualquier 
                    criterio técnico. Búsqueda semántica inteligente.
                  </p>
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-foreground">
                  <Book className="h-5 w-5 flex-none text-primary" />
                  Glosario Técnico
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-muted-foreground">
                  <p className="flex-auto">
                    Acceso instantáneo a códigos de observación, casos especiales y 
                    referencias técnicas vinculadas a modelos específicos.
                  </p>
                </dd>
              </div>
              <div className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-foreground">
                  <Upload className="h-5 w-5 flex-none text-primary" />
                  Digitalización OCR
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-muted-foreground">
                  <p className="flex-auto">
                    Convierte PDFs y documentos manuales en información estructurada y 
                    buscable mediante tecnología OCR avanzada.
                  </p>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:max-w-none">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Mejora tu Eficiencia
              </h2>
              <p className="mt-4 text-lg leading-8 text-muted-foreground">
                Números que demuestran el impacto de la digitalización
              </p>
            </div>
            <dl className="mt-16 grid grid-cols-1 gap-0.5 overflow-hidden rounded-2xl text-center sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col bg-muted/50 p-8">
                <dt className="text-sm font-semibold leading-6 text-muted-foreground">
                  Reducción en tiempo de búsqueda
                </dt>
                <dd className="order-first text-3xl font-semibold tracking-tight text-foreground">
                  80%
                </dd>
              </div>
              <div className="flex flex-col bg-muted/50 p-8">
                <dt className="text-sm font-semibold leading-6 text-muted-foreground">
                  Precisión en resultados
                </dt>
                <dd className="order-first text-3xl font-semibold tracking-tight text-foreground">
                  95%
                </dd>
              </div>
              <div className="flex flex-col bg-muted/50 p-8">
                <dt className="text-sm font-semibold leading-6 text-muted-foreground">
                  Mandos en base de datos
                </dt>
                <dd className="order-first text-3xl font-semibold tracking-tight text-foreground">
                  500+
                </dd>
              </div>
              <div className="flex flex-col bg-muted/50 p-8">
                <dt className="text-sm font-semibold leading-6 text-muted-foreground">
                  Compatibilidad dispositivos
                </dt>
                <dd className="order-first text-3xl font-semibold tracking-tight text-foreground">
                  100%
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
              ¿Listo para modernizar tu flujo de trabajo?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-foreground/80">
              Comienza a usar la aplicación y experimenta la diferencia de tener toda 
              la información técnica al alcance de tus dedos.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button 
                variant="secondary" 
                size="lg" 
                asChild
                className="light:bg-white light:text-[#002D72] light:hover:bg-gray-100"
              >
                <Link href="/search">
                  Comenzar Ahora
                </Link>
              </Button>
              <Button 
                variant="secondary" 
                size="lg" 
                asChild
                className="light:bg-white light:text-[#002D72] light:hover:bg-gray-100"
              >
                <Link href="/admin">
                  <Users className="mr-2 h-4 w-4" />
                  Panel Admin
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}