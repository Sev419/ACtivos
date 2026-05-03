"use server";

import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

const INVALID_RESIDENT_CREDENTIALS = "Credenciales inválidas o no pertenece a este edificio.";

export async function validateResident({
  buildingId,
  identifier,
  contact,
  password,
}: {
  buildingId: string;
  identifier: string;
  contact: string;
  password: string;
}) {
  try {
    const normalizedIdentifier = identifier.trim();
    const normalizedContact = contact.trim();

    if (!buildingId || !normalizedIdentifier || !normalizedContact || !password) {
      return { success: false, error: INVALID_RESIDENT_CREDENTIALS };
    }

    const user = await prisma.user.findFirst({
      where: {
        building_id: buildingId,
        rol: "user",
        estado: "activo",
        OR: [
          { codigo_usuario: normalizedIdentifier },
          { documento: normalizedIdentifier },
        ],
        AND: [
          {
            OR: [
              { email: normalizedContact },
              { telefono: normalizedContact },
            ],
          },
        ],
      },
      select: {
        id: true,
        nombre: true,
        tenant_id: true,
        building_id: true,
        documento: true,
        email: true,
        telefono: true,
        codigo_usuario: true,
        unidad: true,
        canal_notificacion_preferido: true,
        must_change_password: true,
        password_hash: true,
      },
    });

    if (!user?.password_hash) {
      return { success: false, error: INVALID_RESIDENT_CREDENTIALS };
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return { success: false, error: INVALID_RESIDENT_CREDENTIALS };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    });

    const safeUser = {
      id: user.id,
      nombre: user.nombre,
      tenant_id: user.tenant_id,
      building_id: user.building_id,
      documento: user.documento,
      email: user.email,
      telefono: user.telefono,
      codigo_usuario: user.codigo_usuario,
      unidad: user.unidad,
      canal_notificacion_preferido: user.canal_notificacion_preferido,
      must_change_password: user.must_change_password,
    };

    return { success: true, data: safeUser };
  } catch {
    return { success: false, error: INVALID_RESIDENT_CREDENTIALS };
  }
}
