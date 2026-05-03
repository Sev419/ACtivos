"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/current-admin";
import {
  assertAdminCanAccessRequest,
  assertValidRequestStatus,
} from "@/lib/authorization";

export async function getAdminDashboardStats() {
  const admin = await getCurrentAdmin();
  if (!admin.building_id) throw new Error("Unauthorized");

  const filter = { tenant_id: admin.tenant_id, building_id: admin.building_id };

  const total = await prisma.request.count({ where: filter });
  const recibidas = await prisma.request.count({ where: { ...filter, estado: "recibida" } });
  const enRevision = await prisma.request.count({ where: { ...filter, estado: "en_revision" } });
  const cerradas = await prisma.request.count({ where: { ...filter, estado: "cerrada" } });
  const rechazadas = await prisma.request.count({ where: { ...filter, estado: "rechazada" } });

  const ultimasSolicitudes = await prisma.request.findMany({
    where: filter,
    orderBy: { created_at: "desc" },
    take: 5,
    include: { user: { select: { nombre: true } } }
  });

  return { success: true, data: { total, recibidas, enRevision, cerradas, rechazadas, ultimasSolicitudes } };
}

export async function getAdminIncomingRequestsSummary() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin.building_id) throw new Error("Unauthorized");

    const filter = {
      tenant_id: admin.tenant_id,
      building_id: admin.building_id,
      estado: "recibida",
    };

    const [count, latestRequest] = await Promise.all([
      prisma.request.count({ where: filter }),
      prisma.request.findFirst({
        where: filter,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          created_at: true,
          tipo_solicitud: true,
          user: { select: { nombre: true } },
        },
      }),
    ]);

    return {
      success: true,
      data: {
        count,
        latestRequest,
        checkedAt: new Date(),
      },
    };
  } catch {
    return { success: false, error: "No fue posible consultar solicitudes entrantes." };
  }
}

export async function getAdminRequests({ statusFilter }: { statusFilter?: string } = {}) {
  const admin = await getCurrentAdmin();
  if (!admin.building_id) throw new Error("Unauthorized");

  const requests = await prisma.request.findMany({
    where: {
      tenant_id: admin.tenant_id,
      building_id: admin.building_id,
      ...(statusFilter && statusFilter !== "ALL" ? { estado: statusFilter } : {})
    },
    orderBy: { created_at: "desc" },
    include: { user: { select: { nombre: true, documento: true } } }
  });

  return { success: true, data: requests };
}

export async function getAdminRequestById({ requestId }: { requestId: string }) {
  const admin = await getCurrentAdmin();
  if (!admin.building_id) throw new Error("Unauthorized");

  const request = await prisma.request.findFirst({
    where: {
      id: requestId,
      tenant_id: admin.tenant_id,
      building_id: admin.building_id,
    },
    include: {
      user: { select: { nombre: true, documento: true, telefono: true, email: true } },
      building: { select: { nombre: true } },
      messages: { orderBy: { created_at: "asc" } }
    }
  });

  return { success: true, data: request };
}

export async function updateRequestStatus({ requestId, status }: { requestId: string, status: string }) {
  try {
    const validStatus = assertValidRequestStatus(status);
    const { admin, request } = await assertAdminCanAccessRequest(requestId);

    await prisma.request.update({
      where: { id: request.id },
      data: { estado: validStatus }
    });

    // Notificar en el chat de la solicitud
    await prisma.chatMessage.create({
      data: {
        tenant_id: admin.tenant_id,
        building_id: admin.building_id,
        user_id: request.user_id,
        request_id: request.id,
        sender_type: "bot",
        message: `El estado de tu solicitud ha cambiado a: ${validStatus}`
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Error updating request status:", error);
    return { success: false, error: "No fue posible actualizar el estado de la solicitud." };
  }
}

export async function respondToRequest({ requestId, response }: { requestId: string, response: string }) {
  try {
    const { admin, request } = await assertAdminCanAccessRequest(requestId);

    await prisma.chatMessage.create({
      data: {
        tenant_id: admin.tenant_id,
        building_id: admin.building_id,
        user_id: request.user_id,
        request_id: request.id,
        sender_type: "admin",
        message: response
      }
    });
    
    await prisma.request.update({
      where: { id: request.id },
      data: { respuesta_admin: response }
    });

    return { success: true };
  } catch (error) {
    console.error("Error responding to request:", error);
    return { success: false, error: "No fue posible responder la solicitud." };
  }
}
