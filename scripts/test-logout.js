const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testLogout() {
  try {
    console.log('🧪 Probando funcionalidad de logout...');
    
    // Verificar sesiones activas
    try {
      const sessions = await prisma.session.findMany({
        include: { user: true }
      });
      
      console.log(`📊 Sesiones activas encontradas: ${sessions.length}`);
      sessions.forEach(session => {
        console.log(`- Usuario: ${session.user.email} - Expira: ${session.expires}`);
      });
    } catch (error) {
      console.log('⚠️ No se pudieron verificar sesiones:', error.message);
    }
    
    // Verificar tokens de cuenta
    try {
      const accounts = await prisma.account.findMany({
        include: { user: true }
      });
      
      console.log(`🔑 Tokens de cuenta encontrados: ${accounts.length}`);
      accounts.forEach(account => {
        console.log(`- Usuario: ${account.user.email} - Provider: ${account.provider}`);
      });
    } catch (error) {
      console.log('⚠️ No se pudieron verificar tokens de cuenta:', error.message);
    }
    
    console.log('\n🔧 Para probar el logout:');
    console.log('1. Ve a http://localhost:3001 (puerto actual)');
    console.log('2. Inicia sesión con admin@mandos.com / admin123');
    console.log('3. Haz clic en tu perfil (esquina superior derecha)');
    console.log('4. Selecciona "Cerrar Sesión"');
    console.log('5. Si no funciona, usa "Cerrar Sesión (Forzado)"');
    console.log('6. O ve directamente a http://localhost:3001/logout');
    
    console.log('\n📋 Verificaciones manuales:');
    console.log('- Verifica que no puedas acceder a /admin después del logout');
    console.log('- Verifica que no puedas acceder a /search sin login');
    console.log('- Verifica que las cookies se hayan eliminado');
    console.log('- Verifica que localStorage esté limpio');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLogout(); 