"use server";
import prisma from "@/lib/prisma";
import { writeFile, unlink } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import {
  assertAdminCanAccessDocument,
  assertAdminCanAccessRequest,
  assertResidentCanAccessRequest,
  getRequestScopedToAdmin,
} from "@/lib/authorization";

const UPLOAD_DIR = path.join(process.cwd(), "public/uploads/requests");
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function getAdminRequestDocuments({ requestId }: { requestId: string }) {
  try {
    await getRequestScopedToAdmin(requestId);

    const documents = await prisma.requestDocument.findMany({
      where: { request_id: requestId },
      orderBy: { created_at: "desc" },
    });
    return { success: true, data: documents };
  } catch (error) {
    console.error("Error fetching documents:", error);
    return { success: false, error: "Failed to fetch documents" };
  }
}

export async function getResidentRequestDocuments({
  userId,
  requestId,
}: {
  userId: string;
  requestId: string;
}) {
  try {
    await assertResidentCanAccessRequest({ userId, requestId });

    const documents = await prisma.requestDocument.findMany({
      where: { request_id: requestId },
      orderBy: { created_at: "desc" },
    });
    return { success: true, data: documents };
  } catch (error) {
    console.error("Error fetching resident documents:", error);
    return { success: false, error: "Failed to fetch documents" };
  }
}

export async function getRequestDocuments({ requestId }: { requestId: string }) {
  return getAdminRequestDocuments({ requestId });
}

export async function uploadRequestDocument(formData: FormData) {
  try {
    const file = formData.get("file") as File;
    const requestId = formData.get("requestId") as string;
    const documentType = formData.get("documentType") as string;

    if (!file || !requestId || !documentType) {
      return { success: false, error: "Missing required fields" };
    }

    if (file.size > MAX_FILE_SIZE) {
      return { success: false, error: "El archivo excede el limite de 5MB." };
    }

    const { admin } = await assertAdminCanAccessRequest(requestId);

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const fileName = `${uniqueSuffix}-${sanitizedName}`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    await writeFile(filePath, buffer);

    const fileUrl = `/uploads/requests/${fileName}`;

    const document = await prisma.requestDocument.create({
      data: {
        request_id: requestId,
        nombre_archivo: file.name,
        url_archivo: fileUrl,
        tipo_documento: documentType,
        uploaded_by: admin.id,
      },
    });

    revalidatePath(`/admin/requests/${requestId}`);
    return { success: true, data: document };
  } catch (error) {
    console.error("Error uploading document:", error);
    return { success: false, error: "Error interno al subir el documento." };
  }
}

export async function deleteRequestDocument({ documentId }: { documentId: string }) {
  try {
    const { document } = await assertAdminCanAccessDocument(documentId);

    try {
      const fileName = path.basename(document.url_archivo);
      await unlink(path.join(UPLOAD_DIR, fileName));
    } catch (fsError) {
      console.warn("Could not delete physical file, might already be deleted:", fsError);
    }

    await prisma.requestDocument.delete({ where: { id: documentId } });

    revalidatePath(`/admin/requests/${document.request_id}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting document:", error);
    return { success: false, error: "Failed to delete document" };
  }
}
