import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { db } from "@/lib/db";
import { logActivity } from "@/lib/activity-logger";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db) as any,
  providers: [
    // Proveedor de credenciales (email/password)
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await db.user.findUnique({
            where: {
              email: credentials.email
            }
          });

          if (!user || !user.password) {
            return null;
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            return null;
          }

          // Verificar que el usuario esté activo
          if (!user.isActive) {
            return null;
          }

          // Actualizar último login
          await db.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() }
          });

          // Log login activity
          try {
            await logActivity({
              userId: user.id,
              action: "LOGIN",
              details: {
                email: user.email,
                name: user.name
              }
            });
          } catch (error) {
            console.error("Error logging login activity:", error);
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image,
          };
        } catch (error) {
          console.error("Error en autenticación:", error);
          return null;
        }
      }
    }),

    // Proveedor de Google (opcional)
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 días
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        
        // FORCE REFRESH: Verificar rol actual en DB cada vez
        try {
          const currentUser = await db.user.findUnique({
            where: { id: token.id as string },
            select: { role: true, isActive: true }
          });
          
          if (currentUser && currentUser.role !== token.role) {
            // Forzar logout si el rol cambió
            session.user.role = currentUser.role as Role;
            console.log("🔄 Rol actualizado automáticamente:", currentUser.role);
          }
        } catch (error) {
          console.error("Error checking user role:", error);
        }
      }
      return session;
    },

    async signIn({ user, account, profile }) {
      // Para proveedores OAuth, crear/actualizar usuario
      if (account?.provider === "google") {
        try {
          const existingUser = await db.user.findUnique({
            where: { email: user.email! }
          });

          if (existingUser) {
            // Actualizar último login
            await db.user.update({
              where: { id: existingUser.id },
              data: { 
                lastLogin: new Date(),
                emailVerified: new Date() // Marcar email como verificado
              }
            });
            return true;
          }

          // Si es un nuevo usuario de Google, crearlo con rol TECNICO por defecto
          await db.user.create({
            data: {
              email: user.email!,
              name: user.name,
              image: user.image,
              emailVerified: new Date(),
              role: Role.TECNICO,
              lastLogin: new Date(),
            }
          });

          return true;
        } catch (error) {
          console.error("Error en signIn:", error);
          return false;
        }
      }

      return true;
    },
  },

  pages: {
    signIn: "/auth/signin",
    signUp: "/auth/signup",
    error: "/auth/error",
  },

  secret: process.env.NEXTAUTH_SECRET,

  debug: process.env.NODE_ENV === "development",
};