const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function resetAdminPassword() {
  try {
    console.log('🔍 Buscando usuario admin...');
    
    // Buscar el usuario admin
    const adminUser = await prisma.user.findFirst({
      where: {
        email: 'admin@mandos.com'
      }
    });

    if (!adminUser) {
      console.log('❌ Usuario admin@mandos.com no encontrado');
      console.log('📝 Creando nuevo usuario admin...');
      
      // Crear nuevo usuario admin
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const newAdmin = await prisma.user.create({
        data: {
          email: 'admin@mandos.com',
          name: 'Administrador',
          password: hashedPassword,
          role: 'ADMINISTRADOR'
        }
      });
      
      console.log('✅ Usuario admin creado exitosamente');
      console.log('📧 Email: admin@mandos.com');
      console.log('🔑 Contraseña: admin123');
      console.log('👤 Rol: ADMINISTRADOR');
      
    } else {
      console.log('✅ Usuario admin encontrado');
      console.log('📧 Email:', adminUser.email);
      console.log('👤 Rol:', adminUser.role);
      
      // Resetear contraseña
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await prisma.user.update({
        where: { id: adminUser.id },
        data: { password: hashedPassword }
      });
      
      console.log('✅ Contraseña reseteada exitosamente');
      console.log('🔑 Nueva contraseña: admin123');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetAdminPassword(); 