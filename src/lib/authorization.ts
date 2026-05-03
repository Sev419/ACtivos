import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/current-admin";

const REQUEST_STATUSES = [
  "recibida",
  "en_revision",
  "requiere_info",
  "aprobada",
  "rechazada",
  "cerrada",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

type ResidentIdentityParams = {
  buildingId: string;
  document: string;
  emailOrPhone?: string;
};

type ResidentRequestParams = {
  userId: string;
  requestId: string;
};

type ScopedResidentAvailabilityParams = {
  tenantId: string;
  buildingId: string;
  excludeResidentId?: string;
};

type ResidentCodeAvailabilityParams = ScopedResidentAvailabilityParams & {
  codigoUsuario: string;
};

type ResidentDocumentAvailabilityParams = ScopedResidentAvailabilityParams & {
  documento: string;
};

type ResidentEmailAvailabilityParams = ScopedResidentAvailabilityParams & {
  email: string;
};

type ResidentPhoneAvailabilityParams = ScopedResidentAvailabilityParams & {
  telefono: string;
};

type CurrentAdmin = Awaited<ReturnType<typeof getCurrentAdmin>>;
type CurrentAdminWithBuilding = CurrentAdmin & { building_id: string };

function assertAdminHasBuilding(
  admin: CurrentAdmin
): asserts admin is CurrentAdminWithBuilding {
  if (!admin.building_id) {
    throw new Error("Unauthorized: admin is not scoped to a building.");
  }
}

export async function assertAdminCanAccessRequest(requestId: string) {
  const admin = await getCurrentAdmin();
  assertAdminHasBuilding(admin);

  const request = await prisma.request.findFirst({
    where: {
      id: requestId,
      tenant_id: admin.tenant_id,
      building_id: admin.building_id,
    },
  });

  if (!request) {
    throw new Error("Unauthorized: request not found for this admin scope.");
  }

  return { admin, request };
}

export async function getRequestScopedToAdmin(requestId: string) {
  return assertAdminCanAccessRequest(requestId);
}

export async function assertAdminCanAccessDocument(documentId: string) {
  const admin = await getCurrentAdmin();
  assertAdminHasBuilding(admin);

  const document = await prisma.requestDocument.findFirst({
    where: {
      id: documentId,
      request: {
        tenant_id: admin.tenant_id,
        building_id: admin.building_id,
      },
    },
    include: {
      request: true,
    },
  });

  if (!document) {
    throw new Error("Unauthorized: document not found for this admin scope.");
  }

  return { admin, document };
}

export async function assertAdminCanAccessResident(residentId: string) {
  const admin = await getCurrentAdmin();
  assertAdminHasBuilding(admin);

  const resident = await prisma.user.findFirst({
    where: {
      id: residentId,
      tenant_id: admin.tenant_id,
      building_id: admin.building_id,
      rol: "user",
    },
  });

  if (!resident) {
    throw new Error("Resident not found for this admin scope.");
  }

  return { admin, resident };
}

export async function assertResidentCodeAvailable({
  tenantId,
  buildingId,
  codigoUsuario,
  excludeResidentId,
}: ResidentCodeAvailabilityParams) {
  const existingResident = await prisma.user.findFirst({
    where: {
      tenant_id: tenantId,
      building_id: buildingId,
      rol: "user",
      codigo_usuario: codigoUsuario,
      ...(excludeResidentId ? { id: { not: excludeResidentId } } : {}),
    },
  });

  if (existingResident) {
    throw new Error("Resident code already exists.");
  }
}

export async function assertResidentDocumentAvailable({
  tenantId,
  buildingId,
  documento,
  excludeResidentId,
}: ResidentDocumentAvailabilityParams) {
  const existingResident = await prisma.user.findFirst({
    where: {
      tenant_id: tenantId,
      building_id: buildingId,
      rol: "user",
      documento,
      ...(excludeResidentId ? { id: { not: excludeResidentId } } : {}),
    },
  });

  if (existingResident) {
    throw new Error("Resident document already exists.");
  }
}

export async function assertResidentEmailAvailable({
  tenantId,
  buildingId,
  email,
  excludeResidentId,
}: ResidentEmailAvailabilityParams) {
  const existingResident = await prisma.user.findFirst({
    where: {
      tenant_id: tenantId,
      building_id: buildingId,
      rol: "user",
      email,
      ...(excludeResidentId ? { id: { not: excludeResidentId } } : {}),
    },
  });

  if (existingResident) {
    throw new Error("Resident email already exists.");
  }
}

export async function assertResidentPhoneAvailable({
  tenantId,
  buildingId,
  telefono,
  excludeResidentId,
}: ResidentPhoneAvailabilityParams) {
  const existingResident = await prisma.user.findFirst({
    where: {
      tenant_id: tenantId,
      building_id: buildingId,
      rol: "user",
      telefono,
      ...(excludeResidentId ? { id: { not: excludeResidentId } } : {}),
    },
  });

  if (existingResident) {
    throw new Error("Resident phone already exists.");
  }
}

export async function assertResidentCanAccessRequest({
  userId,
  requestId,
}: ResidentRequestParams) {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      rol: "user",
      estado: "activo",
    },
  });

  if (!user || !user.building_id) {
    throw new Error("Unauthorized: resident not found or not scoped to a building.");
  }

  const request = await prisma.request.findFirst({
    where: {
      id: requestId,
      user_id: user.id,
      tenant_id: user.tenant_id,
      building_id: user.building_id,
    },
  });

  if (!request) {
    throw new Error("Unauthorized: request not found for this resident scope.");
  }

  return { user, request };
}

export async function getResidentScopedRequests(userId: string) {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      rol: "user",
      estado: "activo",
    },
  });

  if (!user || !user.building_id) {
    throw new Error("Unauthorized: resident not found or not scoped to a building.");
  }

  const requests = await prisma.request.findMany({
    where: {
      user_id: user.id,
      tenant_id: user.tenant_id,
      building_id: user.building_id,
    },
    orderBy: { created_at: "desc" },
  });

  return { user, requests };
}

export function assertValidRequestStatus(status: string): RequestStatus {
  if (!REQUEST_STATUSES.includes(status as RequestStatus)) {
    throw new Error("Invalid request status.");
  }

  return status as RequestStatus;
}

export async function assertResidentIdentity({
  buildingId,
  document,
  emailOrPhone,
}: ResidentIdentityParams) {
  if (!emailOrPhone) {
    throw new Error("Unauthorized: resident email or phone is required.");
  }

  const user = await prisma.user.findFirst({
    where: {
      building_id: buildingId,
      documento: document,
      estado: "activo",
      rol: "user",
      OR: [{ email: emailOrPhone }, { telefono: emailOrPhone }],
    },
    select: {
      id: true,
      nombre: true,
      tenant_id: true,
      building_id: true,
    },
  });

  if (!user) {
    throw new Error("Unauthorized: resident identity could not be verified.");
  }

  return user;
}
