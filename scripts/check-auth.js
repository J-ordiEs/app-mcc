const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAuth() {
  try {
    console.log('🔍 Verificando estado de autenticación...\n');

    // Verificar conexión a la base de datos
    console.log('📊 Verificando conexión a la base de datos...');
    await prisma.$connect();
    console.log('✅ Conexión a la base de datos exitosa\n');

    // Contar usuarios
    console.log('👥 Verificando usuarios en la base de datos...');
    const userCount = await prisma.user.count();
    console.log(`📈 Total de usuarios: ${userCount}\n`);

    if (userCount > 0) {
      // Mostrar usuarios
      console.log('👤 Lista de usuarios:');
      const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          lastLogin: true
        }
      });

      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name || 'Sin nombre'} (${user.email})`);
        console.log(`   Rol: ${user.role}`);
        console.log(`   Activo: ${user.isActive ? '✅' : '❌'}`);
        console.log(`   Último login: ${user.lastLogin || 'Nunca'}`);
        console.log('');
      });
    }

    // Verificar variables de entorno
    console.log('🔧 Verificando variables de entorno...');
    const requiredVars = [
      'NEXTAUTH_URL',
      'NEXTAUTH_SECRET',
      'DATABASE_URL'
    ];

    requiredVars.forEach(varName => {
      const value = process.env[varName];
      if (value) {
        console.log(`✅ ${varName}: ${varName.includes('SECRET') ? '***' : value}`);
      } else {
        console.log(`❌ ${varName}: NO DEFINIDA`);
      }
    });

    console.log('\n🎯 Recomendaciones:');
    if (userCount === 0) {
      console.log('⚠️  No hay usuarios registrados. Crea un usuario administrador:');
      console.log('   npm run seed');
    }

    if (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET === 'tu-clave-secreta-muy-segura-aqui-cambiar-en-produccion') {
      console.log('⚠️  NEXTAUTH_SECRET debe ser cambiada por una clave segura');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkAuth(); 