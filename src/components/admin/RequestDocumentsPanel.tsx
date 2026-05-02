"use client";
import React, { useCallback, useEffect, useState } from "react";
import { uploadRequestDocument, deleteRequestDocument, getRequestDocuments } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface RequestDocumentsPanelProps {
  requestId: string;
}

type RequestDocumentSummary = {
  id: string;
  nombre_archivo: string;
  url_archivo: string;
  tipo_documento: string;
  created_at: Date;
};

export function RequestDocumentsPanel({ requestId }: RequestDocumentsPanelProps) {
  const [documents, setDocuments] = useState<RequestDocumentSummary[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState("");
  const [loading, setLoading] = useState(false);

  const loadDocuments = useCallback(async () => {
    const res = await getRequestDocuments({ requestId });
    if (res.success && res.data) {
      setDocuments(res.data);
    }
  }, [requestId]);

  useEffect(() => {
    const loadInitialDocuments = async () => {
      const res = await getRequestDocuments({ requestId });
      if (res.success && res.data) {
        setDocuments(res.data);
      }
    };

    loadInitialDocuments();
  }, [requestId]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !docType) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", docType);
    formData.append("requestId", requestId);

    const res = await uploadRequestDocument(formData);
    if (res.success) {
      setFile(null);
      setDocType("");
      (document.getElementById('file-upload') as HTMLInputElement).value = ''; // Reset input
      await loadDocuments();
    } else {
      alert("Error subiendo documento: " + res.error);
    }
    setLoading(false);
  };

  const handleDelete = async (documentId: string) => {
    if (!confirm("¿Está seguro de eliminar este documento?")) return;
    setLoading(true);
    const res = await deleteRequestDocument({ documentId });
    if (res.success) {
      await loadDocuments();
    } else {
      alert("Error eliminando documento");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <form onSubmit={handleUpload} className="bg-slate-50 p-4 border rounded-lg space-y-4">
        <h3 className="font-semibold text-slate-800 text-sm">Cargar Nuevo Documento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs">Archivo (Max 5MB)</Label>
            <Input 
              id="file-upload"
              type="file" 
              accept=".pdf,.jpg,.png,.docx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="bg-white text-sm"
              disabled={loading}
              required
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Tipo de Documento</Label>
            <Select value={docType} onValueChange={(val) => val && setDocType(val)} disabled={loading} required>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Seleccionar..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CERTIFICADO_RESIDENCIA">Certificado de Residencia</SelectItem>
                <SelectItem value="PAZ_Y_SALVO">Paz y Salvo</SelectItem>
                <SelectItem value="REGLAMENTO_PROPIEDAD">Reglamento Propiedad</SelectItem>
                <SelectItem value="RESPUESTA_ADMINISTRACION">Respuesta Oficial</SelectItem>
                <SelectItem value="SOPORTE_NOVEDAD">Soporte Novedad</SelectItem>
                <SelectItem value="OTRO">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" disabled={loading || !file || !docType} className="bg-slate-900 w-full md:w-auto">
          {loading ? "Subiendo..." : "Subir Documento"}
        </Button>
      </form>

      {/* Documents Table */}
      <div className="border rounded-lg bg-white overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre de Archivo</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-slate-500 py-4">No hay documentos adjuntos.</TableCell>
              </TableRow>
            )}
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium text-sm max-w-[200px] truncate" title={doc.nombre_archivo}>
                  {doc.nombre_archivo}
                </TableCell>
                <TableCell className="text-xs text-slate-500">{doc.tipo_documento}</TableCell>
                <TableCell className="text-xs text-slate-500">{new Date(doc.created_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right space-x-2">
                  <a href={doc.url_archivo} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm" className="text-xs">Ver / Bajar</Button>
                  </a>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(doc.id)} disabled={loading} className="text-xs">
                    Eliminar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
