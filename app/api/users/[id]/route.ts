import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logActivity, getClientIP, getUserAgent } from "@/lib/activity-logger";

// GET - Obtener usuario específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado"
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado"
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_active: user.isActive,
        last_login: user.lastLogin,
        created_at: user.createdAt,
        updated_at: user.updatedAt,
      }
    });

  } catch (error) {
    console.error("Get user API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}

// PUT - Actualizar usuario (rol y estado)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado",
          message: "Solo los administradores pueden actualizar usuarios"
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    // Validar que no se está intentando modificar el propio usuario administrador
    if (id === session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Operación no permitida",
          message: "No puedes modificar tu propio usuario"
        },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe
    const existingUser = await db.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado"
        },
        { status: 404 }
      );
    }

    const { role, isActive } = body;

    // Validar rol
    if (role && !["TECNICO", "ADMINISTRADOR"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          error: "Rol inválido",
          message: "El rol debe ser TECNICO o ADMINISTRADOR"
        },
        { status: 400 }
      );
    }

    // Obtener usuario actual para comparar cambios
    const userBefore = await db.user.findUnique({
      where: { id },
      select: { role: true, isActive: true, email: true }
    });

    // Actualizar usuario
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        ...(role && { role }),
        ...(typeof isActive === 'boolean' && { isActive }),
      }
    });

    // Log activities for the changes
    const ipAddress = getClientIP(request);
    const userAgent = getUserAgent(request);

    if (role && userBefore?.role !== role) {
      await logActivity({
        userId: session.user.id,
        action: "UPDATE_USER_ROLE",
        entity: "user",
        entityId: id,
        details: {
          targetUser: userBefore?.email,
          oldRole: userBefore?.role,
          newRole: role
        },
        ipAddress,
        userAgent
      });
    }

    if (isActive !== undefined && userBefore?.isActive !== isActive) {
      await logActivity({
        userId: session.user.id,
        action: "TOGGLE_USER_STATUS",
        entity: "user",
        entityId: id,
        details: {
          targetUser: userBefore?.email,
          oldStatus: userBefore?.isActive ? "Activo" : "Inactivo",
          newStatus: isActive ? "Activo" : "Inactivo"
        },
        ipAddress,
        userAgent
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        is_active: updatedUser.isActive,
        last_login: updatedUser.lastLogin,
        created_at: updatedUser.createdAt,
        updated_at: updatedUser.updatedAt,
      },
      message: "Usuario actualizado exitosamente"
    });

  } catch (error) {
    console.error("Update user API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        message: "No se pudo actualizar el usuario"
      },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar usuario (solo deshabilitar)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "ADMINISTRADOR") {
      return NextResponse.json(
        {
          success: false,
          error: "No autorizado"
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Validar que no se está intentando eliminar el propio usuario
    if (id === session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Operación no permitida",
          message: "No puedes eliminar tu propio usuario"
        },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe
    const existingUser = await db.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado"
        },
        { status: 404 }
      );
    }

    // En lugar de eliminar, deshabilitamos el usuario
    await db.user.update({
      where: { id },
      data: { isActive: false }
    });

    return NextResponse.json({
      success: true,
      message: "Usuario deshabilitado exitosamente"
    });

  } catch (error) {
    console.error("Delete user API Error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor"
      },
      { status: 500 }
    );
  }
}