const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkSession() {
  try {
    console.log('🔍 Verificando usuarios en la base de datos...');
    
    // Verificar todos los usuarios
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true
      }
    });
    
    console.log('\n📊 Usuarios encontrados:');
    users.forEach(user => {
      console.log(`- ${user.email} (${user.role}) - Activo: ${user.isActive}`);
    });
    
    // Verificar usuario admin específicamente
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
      console.log(`- Último login: ${adminUser.lastLogin}`);
    } else {
      console.log('\n❌ Usuario admin no encontrado');
    }
    
    // Verificar sesiones activas (si existe la tabla)
    try {
      const sessions = await prisma.session.findMany({
        include: { user: true }
      });
      
      console.log('\n🔐 Sesiones activas:');
      sessions.forEach(session => {
        console.log(`- Usuario: ${session.user.email} - Expira: ${session.expires}`);
      });
    } catch (error) {
      console.log('\n⚠️ No se pudo verificar sesiones (tabla no existe o error):', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSession(); 