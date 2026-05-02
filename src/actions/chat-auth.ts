"use server";
import { assertResidentIdentity } from "@/lib/authorization";

export async function validateResident({
  buildingId,
  document,
  emailOrPhone,
}: {
  buildingId: string;
  document: string;
  emailOrPhone: string;
}) {
  try {
    const user = await assertResidentIdentity({
      buildingId,
      document,
      emailOrPhone: emailOrPhone.trim() || undefined,
    });

    return { success: true, data: user };
  } catch (error) {
    console.error("Error validating resident:", error);
    return { success: false, error: "Credenciales invÃ¡lidas o no pertenece a este edificio." };
  }
}
