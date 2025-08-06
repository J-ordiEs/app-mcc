const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testAuth() {
  try {
    console.log('🧪 Probando sistema de autenticación...\n');

    // 1. Verificar usuarios existentes
    console.log('📊 Usuarios en la base de datos:');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        password: true
      }
    });

    users.forEach(user => {
      console.log(`- ${user.email} (${user.role}) - Activo: ${user.isActive}`);
    });

    // 2. Verificar usuario admin específicamente
    const adminUser = await prisma.user.findFirst({
      where: { email: 'admin@mandos.com' }
    });

    if (adminUser) {
      console.log('\n✅ Usuario admin encontrado:');
      console.log(`- ID: ${adminUser.id}`);
      console.log(`- Email: ${adminUser.email}`);
      console.log(`- Nombre: ${adminUser.name}`);
      console.log(`- Rol: ${adminUser.role}`);
      console.log(`- Activo: ${adminUser.isActive}`);
      console.log(`- Tiene contraseña: ${!!adminUser.password}`);

      // 3. Probar hash de contraseña
      if (adminUser.password) {
        const testPassword = 'admin123';
        const isValid = await bcrypt.compare(testPassword, adminUser.password);
        console.log(`- Contraseña 'admin123' válida: ${isValid}`);
      }
    } else {
      console.log('\n❌ Usuario admin no encontrado');
    }

    // 4. Verificar sesiones activas
    console.log('\n🔐 Sesiones activas:');
    try {
      const sessions = await prisma.session.findMany({
        include: { user: true }
      });
      console.log(`- Sesiones encontradas: ${sessions.length}`);
      sessions.forEach(session => {
        console.log(`  * ${session.user.email} - Expira: ${session.expires}`);
      });
    } catch (error) {
      console.log('⚠️ No se pudieron verificar sesiones:', error.message);
    }

    // 5. Verificar tokens de cuenta
    console.log('\n🔑 Tokens de cuenta:');
    try {
      const accounts = await prisma.account.findMany({
        include: { user: true }
      });
      console.log(`- Tokens encontrados: ${accounts.length}`);
      accounts.forEach(account => {
        console.log(`  * ${account.user.email} - Provider: ${account.provider}`);
      });
    } catch (error) {
      console.log('⚠️ No se pudieron verificar tokens:', error.message);
    }

    // 6. Instrucciones para probar
    console.log('\n🔧 Para probar el login:');
    console.log('1. Ve a http://localhost:3000/auth/signin');
    console.log('2. Usa las credenciales:');
    console.log('   - Email: admin@mandos.com');
    console.log('   - Contraseña: admin123');
    console.log('3. Si no funciona, ejecuta: node scripts/reset-admin-password.js');
    console.log('4. Luego ejecuta: node scripts/force-logout.js');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testAuth(); 