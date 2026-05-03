"use server";

import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/current-admin";
import {
  assertAdminCanAccessResident,
  assertResidentCodeAvailable,
  assertResidentDocumentAvailable,
  assertResidentEmailAvailable,
  assertResidentPhoneAvailable,
} from "@/lib/authorization";

const NOT_AUTHORIZED_ERROR = "No autorizado.";
const RESIDENT_NOT_FOUND_ERROR = "Residente no encontrado.";
const INVALID_DATA_ERROR = "Datos inválidos.";

const NOTIFICATION_CHANNELS = ["email", "telefono", "ambos"] as const;
const RESIDENT_STATES = ["activo", "inactivo"] as const;

type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];
type ResidentState = (typeof RESIDENT_STATES)[number];

type ActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

export type GetAdminResidentsParams = {
  query?: string;
};

export type CreateResidentInput = {
  nombre: string;
  documento: string;
  codigo_usuario: string;
  unidad: string;
  email?: string | null;
  telefono?: string | null;
  canal_notificacion_preferido: string;
  password: string;
  estado?: string;
};

export type UpdateResidentInput = {
  nombre?: string;
  documento?: string;
  codigo_usuario?: string;
  unidad?: string;
  email?: string | null;
  telefono?: string | null;
  canal_notificacion_preferido?: string;
  estado?: string;
};

export type ResidentListItem = {
  id: string;
  nombre: string;
  documento: string;
  email: string | null;
  telefono: string | null;
  rol: string;
  estado: string;
  tenant_id: string;
  building_id: string | null;
  codigo_usuario: string | null;
  unidad: string | null;
  canal_notificacion_preferido: string | null;
  must_change_password: boolean;
  password_reset_at: Date | null;
  last_login_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

type ScopedAdmin = Awaited<ReturnType<typeof getCurrentAdmin>> & {
  building_id: string;
};

const residentSelect = {
  id: true,
  nombre: true,
  documento: true,
  email: true,
  telefono: true,
  rol: true,
  estado: true,
  tenant_id: true,
  building_id: true,
  codigo_usuario: true,
  unidad: true,
  canal_notificacion_preferido: true,
  must_change_password: true,
  password_reset_at: true,
  last_login_at: true,
  created_at: true,
  updated_at: true,
} satisfies Record<keyof ResidentListItem, true>;

function normalizeText(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function assertScopedAdmin(admin: Awaited<ReturnType<typeof getCurrentAdmin>>): ScopedAdmin {
  if (!admin.building_id) {
    throw new Error(NOT_AUTHORIZED_ERROR);
  }

  return admin as ScopedAdmin;
}

function assertNotificationChannel(value: string): NotificationChannel {
  if (!NOTIFICATION_CHANNELS.includes(value as NotificationChannel)) {
    throw new Error(INVALID_DATA_ERROR);
  }

  return value as NotificationChannel;
}

function assertResidentState(value: string): ResidentState {
  if (!RESIDENT_STATES.includes(value as ResidentState)) {
    throw new Error(INVALID_DATA_ERROR);
  }

  return value as ResidentState;
}

function assertPassword(value: string) {
  if (value.trim().length < 8) {
    throw new Error(INVALID_DATA_ERROR);
  }
}

function validateEmail(email: string | null) {
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(INVALID_DATA_ERROR);
  }
}

function validateRequiredResidentFields(input: {
  nombre: string | null;
  documento: string | null;
  codigoUsuario: string | null;
  unidad: string | null;
  email: string | null;
  telefono: string | null;
}) {
  if (
    !input.nombre ||
    input.nombre.length < 2 ||
    !input.documento ||
    input.documento.length < 3 ||
    !input.codigoUsuario ||
    input.codigoUsuario.length < 3 ||
    !input.unidad ||
    (!input.email && !input.telefono)
  ) {
    throw new Error(INVALID_DATA_ERROR);
  }

  validateEmail(input.email);
}

function getSafeError(error: unknown) {
  if (!(error instanceof Error)) {
    return INVALID_DATA_ERROR;
  }

  if (error.message === "Resident document already exists.") {
    return "Ya existe un residente con ese documento.";
  }

  if (error.message === "Resident code already exists.") {
    return "Ya existe un residente con ese código.";
  }

  if (error.message === "Resident not found for this admin scope.") {
    return RESIDENT_NOT_FOUND_ERROR;
  }

  if (
    error.message === NOT_AUTHORIZED_ERROR ||
    error.message.includes("Acceso Restringido") ||
    error.message.includes("Unauthorized")
  ) {
    return NOT_AUTHORIZED_ERROR;
  }

  if (
    error.message === "Resident email already exists." ||
    error.message === "Resident phone already exists." ||
    error.message === INVALID_DATA_ERROR
  ) {
    return INVALID_DATA_ERROR;
  }

  return INVALID_DATA_ERROR;
}

async function hashPassword(password: string) {
  assertPassword(password);
  return bcrypt.hash(password, 10);
}

async function validateResidentAvailability(params: {
  tenantId: string;
  buildingId: string;
  documento: string;
  codigoUsuario: string;
  email: string | null;
  telefono: string | null;
  excludeResidentId?: string;
}) {
  await assertResidentDocumentAvailable({
    tenantId: params.tenantId,
    buildingId: params.buildingId,
    documento: params.documento,
    excludeResidentId: params.excludeResidentId,
  });

  await assertResidentCodeAvailable({
    tenantId: params.tenantId,
    buildingId: params.buildingId,
    codigoUsuario: params.codigoUsuario,
    excludeResidentId: params.excludeResidentId,
  });

  if (params.email) {
    await assertResidentEmailAvailable({
      tenantId: params.tenantId,
      buildingId: params.buildingId,
      email: params.email,
      excludeResidentId: params.excludeResidentId,
    });
  }

  if (params.telefono) {
    await assertResidentPhoneAvailable({
      tenantId: params.tenantId,
      buildingId: params.buildingId,
      telefono: params.telefono,
      excludeResidentId: params.excludeResidentId,
    });
  }
}

export async function getAdminResidents(
  params: GetAdminResidentsParams = {}
): Promise<ActionResponse<ResidentListItem[]>> {
  try {
    const admin = assertScopedAdmin(await getCurrentAdmin());
    const query = normalizeText(params.query);

    const residents = await prisma.user.findMany({
      where: {
        tenant_id: admin.tenant_id,
        building_id: admin.building_id,
        rol: "user",
        ...(query
          ? {
              OR: [
                { nombre: { contains: query } },
                { documento: { contains: query } },
                { codigo_usuario: { contains: query } },
                { unidad: { contains: query } },
                { email: { contains: query } },
                { telefono: { contains: query } },
              ],
            }
          : {}),
      },
      orderBy: [{ nombre: "asc" }, { created_at: "desc" }],
      select: residentSelect,
    });

    return { success: true, data: residents };
  } catch (error) {
    return { success: false, error: getSafeError(error) };
  }
}

export async function getAdminResidentById(
  residentId: string
): Promise<ActionResponse<ResidentListItem>> {
  try {
    const { resident } = await assertAdminCanAccessResident(residentId);
    const safeResident = await prisma.user.findUnique({
      where: { id: resident.id },
      select: residentSelect,
    });

    if (!safeResident) {
      throw new Error("Resident not found for this admin scope.");
    }

    return { success: true, data: safeResident };
  } catch (error) {
    return { success: false, error: getSafeError(error) };
  }
}

export async function createResident(
  input: CreateResidentInput
): Promise<ActionResponse<ResidentListItem>> {
  try {
    const admin = assertScopedAdmin(await getCurrentAdmin());
    const nombre = normalizeText(input.nombre);
    const documento = normalizeText(input.documento);
    const codigoUsuario = normalizeText(input.codigo_usuario);
    const unidad = normalizeText(input.unidad);
    const email = normalizeText(input.email);
    const telefono = normalizeText(input.telefono);
    const canalNotificacion = assertNotificationChannel(input.canal_notificacion_preferido);
    const estado = input.estado ? assertResidentState(input.estado) : "activo";

    validateRequiredResidentFields({
      nombre,
      documento,
      codigoUsuario,
      unidad,
      email,
      telefono,
    });

    if (!nombre || !documento || !codigoUsuario || !unidad) {
      throw new Error(INVALID_DATA_ERROR);
    }

    await validateResidentAvailability({
      tenantId: admin.tenant_id,
      buildingId: admin.building_id,
      documento,
      codigoUsuario,
      email,
      telefono,
    });

    const passwordHash = await hashPassword(input.password);

    const resident = await prisma.user.create({
      data: {
        tenant_id: admin.tenant_id,
        building_id: admin.building_id,
        nombre,
        documento,
        codigo_usuario: codigoUsuario,
        unidad,
        email,
        telefono,
        canal_notificacion_preferido: canalNotificacion,
        password_hash: passwordHash,
        rol: "user",
        estado,
        must_change_password: true,
      },
      select: residentSelect,
    });

    return { success: true, data: resident };
  } catch (error) {
    return { success: false, error: getSafeError(error) };
  }
}

export async function updateResident(
  residentId: string,
  input: UpdateResidentInput
): Promise<ActionResponse<ResidentListItem>> {
  try {
    const { admin, resident } = await assertAdminCanAccessResident(residentId);

    const nombre = input.nombre === undefined ? resident.nombre : normalizeText(input.nombre);
    const documento =
      input.documento === undefined ? resident.documento : normalizeText(input.documento);
    const codigoUsuario =
      input.codigo_usuario === undefined
        ? resident.codigo_usuario
        : normalizeText(input.codigo_usuario);
    const unidad = input.unidad === undefined ? resident.unidad : normalizeText(input.unidad);
    const email = input.email === undefined ? resident.email : normalizeText(input.email);
    const telefono =
      input.telefono === undefined ? resident.telefono : normalizeText(input.telefono);
    const canalNotificacion =
      input.canal_notificacion_preferido === undefined
        ? resident.canal_notificacion_preferido
        : assertNotificationChannel(input.canal_notificacion_preferido);
    const estado =
      input.estado === undefined ? resident.estado : assertResidentState(input.estado);

    validateRequiredResidentFields({
      nombre,
      documento,
      codigoUsuario,
      unidad,
      email,
      telefono,
    });

    if (!nombre || !documento || !codigoUsuario || !unidad || !canalNotificacion) {
      throw new Error(INVALID_DATA_ERROR);
    }

    await validateResidentAvailability({
      tenantId: admin.tenant_id,
      buildingId: admin.building_id,
      documento,
      codigoUsuario,
      email,
      telefono,
      excludeResidentId: resident.id,
    });

    const updatedResident = await prisma.user.update({
      where: { id: resident.id },
      data: {
        nombre,
        documento,
        codigo_usuario: codigoUsuario,
        unidad,
        email,
        telefono,
        canal_notificacion_preferido: canalNotificacion,
        estado,
      },
      select: residentSelect,
    });

    return { success: true, data: updatedResident };
  } catch (error) {
    return { success: false, error: getSafeError(error) };
  }
}

export async function deactivateResident(
  residentId: string
): Promise<ActionResponse<ResidentListItem>> {
  return updateResident(residentId, { estado: "inactivo" });
}

export async function activateResident(
  residentId: string
): Promise<ActionResponse<ResidentListItem>> {
  return updateResident(residentId, { estado: "activo" });
}

export async function resetResidentPassword(
  residentId: string,
  newPassword: string
): Promise<ActionResponse<ResidentListItem>> {
  try {
    const { resident } = await assertAdminCanAccessResident(residentId);
    const passwordHash = await hashPassword(newPassword);

    const updatedResident = await prisma.user.update({
      where: { id: resident.id },
      data: {
        password_hash: passwordHash,
        must_change_password: true,
        password_reset_at: new Date(),
      },
      select: residentSelect,
    });

    return { success: true, data: updatedResident };
  } catch (error) {
    return { success: false, error: getSafeError(error) };
  }
}
