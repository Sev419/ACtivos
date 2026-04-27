"use server";
import prisma from "@/lib/prisma";

export async function getActiveBuildings() {
  try {
    const buildings = await prisma.building.findMany({
      where: { estado: "activo" },
      select: {
        id: true,
        nombre: true,
        direccion: true,
        ciudad: true,
        tenant_id: true,
      },
      orderBy: {
        nombre: "asc",
      },
    });
    return { success: true, data: buildings };
  } catch (error) {
    console.error("Error fetching buildings:", error);
    return { success: false, error: "Failed to fetch buildings" };
  }
}
