const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function forceLogout() {
  try {
    console.log('🧹 Limpiando sesiones...');
    
    // Limpiar todas las sesiones
    try {
      const deletedSessions = await prisma.session.deleteMany({});
      console.log(`✅ ${deletedSessions.count} sesiones eliminadas`);
    } catch (error) {
      console.log('⚠️ No se pudieron eliminar sesiones:', error.message);
    }
    
    // Limpiar todos los tokens de cuenta
    try {
      const deletedAccounts = await prisma.account.deleteMany({});
      console.log(`✅ ${deletedAccounts.count} tokens de cuenta eliminados`);
    } catch (error) {
      console.log('⚠️ No se pudieron eliminar tokens de cuenta:', error.message);
    }
    
    // Verificar usuarios admin
    const adminUsers = await prisma.user.findMany({
      where: { role: 'ADMINISTRADOR' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    });
    
    console.log('\n👥 Usuarios administradores disponibles:');
    adminUsers.forEach(user => {
      console.log(`- ${user.email} (${user.name}) - Activo: ${user.isActive}`);
    });
    
    console.log('\n🔑 Para acceder al dashboard:');
    console.log('1. Ve a http://localhost:3000/auth/signin');
    console.log('2. Usa las credenciales:');
    console.log('   - Email: admin@mandos.com');
    console.log('   - Contraseña: admin123');
    console.log('3. Una vez autenticado, ve a http://localhost:3000/admin');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

forceLogout(); 