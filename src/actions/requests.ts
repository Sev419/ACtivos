"use server";
import prisma from "@/lib/prisma";

export async function createRequestFromChat({
  tenantId,
  buildingId,
  userId,
  requestType,
  description,
}: {
  tenantId: string;
  buildingId: string;
  userId: string;
  requestType: string;
  description: string;
}) {
  try {
    const request = await prisma.request.create({
      data: {
        tenant_id: tenantId,
        building_id: buildingId,
        user_id: userId,
        tipo_solicitud: requestType,
        descripcion: description,
        estado: "recibida",
        prioridad: "media",
      },
    });
    
    // Adicionalmente guardar en historial de mensajes de chatbot base
    await prisma.chatMessage.create({
       data: {
         tenant_id: tenantId,
         building_id: buildingId,
         user_id: userId,
         request_id: request.id,
         sender_type: "bot",
         message: `Solicitud registrada exitosamente. Ticket: #${request.id.slice(0, 8)}`,
       }
    });

    return { success: true, data: request };
  } catch (error) {
    console.error("Error creating request:", error);
    return { success: false, error: "Error al registrar la solicitud." };
  }
}

export async function getUserRequests({
  userId,
  buildingId,
}: {
  userId: string;
  buildingId: string;
}) {
  try {
    const requests = await prisma.request.findMany({
      where: {
        user_id: userId,
        building_id: buildingId, // Siempre filtrar por building explícito
      },
      orderBy: { created_at: "desc" },
    });
    return { success: true, data: requests };
  } catch (error) {
    console.error("Error fetching requests:", error);
    return { success: false, error: "Error al obtener las solicitudes." };
  }
}
