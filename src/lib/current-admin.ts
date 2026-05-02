import prisma from "./prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

/**
 * SESIÓN ADMIN - FASE 7 (PRODUCCIÓN/AUTENTICACIÓN REAL)
 * Reemplaza el MOCK de la versión MVP asegurando inyección segura de token JWT.
 */
export async function getCurrentAdmin() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    throw new Error("Acceso Restringido. Inicia sesión en /login");
  }

  const admin = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      rol: { in: ["admin", "superadmin"] },
    },
    include: {
      building: true,
      tenant: true,
    },
  });

  if (!admin) {
    throw new Error("Admin no existe o los permisos son inválidos.");
  }

  return admin;
}
