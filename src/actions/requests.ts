"use server";
import prisma from "@/lib/prisma";
import { getResidentScopedRequests } from "@/lib/authorization";

type CreateRequestFromChatParams = {
  tenantId: string;
  buildingId: string;
  userId: string;
  requestType: string;
  description: string;
};

type GetUserRequestsParams = {
  userId: string;
  buildingId: string;
  tenantId: string;
};

export async function createRequestFromChat(params: CreateRequestFromChatParams) {
  const { userId, requestType, description } = params;

  try {
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        estado: "activo",
        rol: "user",
      },
      select: {
        id: true,
        tenant_id: true,
        building_id: true,
      },
    });

    if (!user || !user.building_id) {
      return { success: false, error: "No fue posible validar el residente." };
    }

    const request = await prisma.request.create({
      data: {
        tenant_id: user.tenant_id,
        building_id: user.building_id,
        user_id: user.id,
        tipo_solicitud: requestType,
        descripcion: description,
        estado: "recibida",
        prioridad: "media",
      },
    });

    await prisma.chatMessage.create({
      data: {
        tenant_id: user.tenant_id,
        building_id: user.building_id,
        user_id: user.id,
        request_id: request.id,
        sender_type: "bot",
        message: `Solicitud registrada exitosamente. Ticket: #${request.id.slice(0, 8)}`,
      },
    });

    return { success: true, data: request };
  } catch (error) {
    console.error("Error creating request:", error);
    return { success: false, error: "Error al registrar la solicitud." };
  }
}

export async function getUserRequests(params: GetUserRequestsParams) {
  const { userId } = params;

  try {
    const { requests } = await getResidentScopedRequests(userId);
    return { success: true, data: requests };
  } catch (error) {
    console.error("Error fetching requests:", error);
    return { success: false, error: "Error al obtener las solicitudes." };
  }
}
