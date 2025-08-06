import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create Glosario entries first
  const glosarioEntries = [
    {
      codigo: "(11)",
      descripcion: "Código de programación para mandos Citroën C2/C3",
      detalles: "Este código se utiliza para programar mandos a distancia en vehículos Citroën C2 y C3 fabricados entre 2003-2010. Requiere herramientas específicas como KD900 o similar.",
      categoria: "Codigos de Programacion",
      ejemplos: JSON.stringify([
        "Programación con KD900: Seleccionar marca Citroën → C2/C3 → Código (11)",
        "Usar después de corte de llave original",
        "Verificar funcionamiento de botones antes de entregar"
      ]),
      mandosAfectados: null,
    },
    {
      codigo: "PCF7936",
      descripcion: "Chip transponder Phillips de 128 bits",
      detalles: "Transponder de frecuencia 125kHz utilizado en llaves de varios fabricantes europeos. Compatible con la mayoría de programadores profesionales.",
      categoria: "Chips y Transponders",
      ejemplos: JSON.stringify([
        "Lectura con AVDI o similar",
        "Clonación directa posible en la mayoría de casos",
        "Verificar voltaje antes de programar"
      ]),
      referencias: JSON.stringify(["https://www.phillips.com/transponders"]),
      mandosAfectados: null,
    },
    {
      codigo: "KD900",
      descripcion: "Programador universal de llaves y mandos",
      detalles: "Herramienta profesional para programación de llaves, lectura de chips y clonado de transponders. Soporta múltiples marcas y modelos.",
      categoria: "Herramientas",
      ejemplos: JSON.stringify([
        "Conexión por OBD2 para programación",
        "Lectura de chips en socket",
        "Generación de llaves por VIN"
      ]),
      mandosAfectados: null,
    },
    {
      codigo: "ID46",
      descripcion: "Chip Texas Instruments para Peugeot/Citroën",
      detalles: "Transponder específico utilizado en vehículos del grupo PSA. Requiere programación específica y no es cloneable directamente.",
      categoria: "Chips y Transponders",
      ejemplos: JSON.stringify([
        "Usar chip virgen ID46 para programación",
        "Requiere PIN code del vehículo",
        "No compatible con clonación directa"
      ]),
      mandosAfectados: null,
    },
    {
      codigo: "BSI",
      descripcion: "Built-in Systems Interface - Unidad central del vehículo",
      detalles: "Sistema central que controla múltiples funciones del vehículo incluyendo inmobilizer, luces, y sistemas de comodidad. Crítico para programación de llaves.",
      categoria: "Sistemas",
      ejemplos: JSON.stringify([
        "Conexión por OBD2 para lectura de errores",
        "Reset de adaptaciones después de programación",
        "Verificar integridad antes de trabajar"
      ]),
      mandosAfectados: null,
    },
    {
      codigo: "(12)",
      descripcion: "El mando puede ser cualquiera de los 4 principales",
      detalles: "Si no funciona bien el cierre centralizado, el nuevo mando no funcionará y pueden dejar de funcionar todos los del cliente.",
      categoria: "Codigos de Programacion",
      mandosAfectados: null,
    },
    {
      codigo: "(13)",
      descripcion: "Tener en cuenta los siguientes puntos",
      detalles: "A la hora de programar, primero reprogramar el del cliente. Los modelos a partir de 2019 pueden requerir de una espera de 30 minutos.",
      categoria: "Procedimientos",
      mandosAfectados: null,
    },
  ];

  for (const entry of glosarioEntries) {
    await prisma.glosarioEntry.upsert({
      where: { codigo: entry.codigo },
      update: {},
      create: entry,
    });
  }

  // Create sample mandos
  const mandos = [
    {
      marca: "Citroën",
      modelo: "C1",
      añoInicio: 2005,
      añoFin: 2012,
      botones: 2,
      chipTransponder: "ID46",
      compatibilidadKd900: true,
      compatibilidadKdX2: false,
      referenciaOriginal: "CE0523",
      glosarioCodes: "(11)",
    },
    {
      marca: "Citroën",
      modelo: "C2",
      añoInicio: 2003,
      añoFin: 2009,
      botones: 2,
      chipTransponder: "ID46",
      compatibilidadKd900: true,
      compatibilidadKdX2: false,
      referenciaOriginal: "CE0536",
      glosarioCodes: "(11)",
    },
    {
      marca: "Citroën",
      modelo: "C3",
      añoInicio: 2002,
      añoFin: 2016,
      botones: 3,
      chipTransponder: "ID46",
      compatibilidadKd900: true,
      compatibilidadKdX2: true,
      referenciaOriginal: "CE0536",
      glosarioCodes: "(11)",
    },
    {
      marca: "Citroën",
      modelo: "C4",
      añoInicio: 2004,
      añoFin: 2018,
      botones: 3,
      chipTransponder: "ID46",
      compatibilidadKd900: true,
      compatibilidadKdX2: true,
      referenciaOriginal: "0523ASK",
      glosarioCodes: "(12)",
    },
    {
      marca: "DS",
      modelo: "DS3",
      añoInicio: 2009,
      añoFin: 2019,
      botones: 3,
      chipTransponder: "ID46",
      compatibilidadKd900: true,
      compatibilidadKdX2: true,
      referenciaOriginal: "0536FSK",
      glosarioCodes: "(13)",
    },
  ];

  for (const mando of mandos) {
    await prisma.mando.create({
      data: mando,
    });
  }

  // Create admin user
  await prisma.user.upsert({
    where: { email: "admin@mandos.com" },
    update: {},
    create: {
      email: "admin@mandos.com",
      name: "Administrador",
      role: "ADMINISTRADOR",
    },
  });

  console.log("✅ Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });