"use client";
import React, { useEffect, useState } from "react";
import { getResidentRequestDocuments } from "@/actions/documents";
import { Button } from "@/components/ui/button";

interface UserRequestDocumentsProps {
  requestId: string;
  userId: string;
}

type RequestDocumentSummary = {
  id: string;
  nombre_archivo: string;
  url_archivo: string;
  tipo_documento: string;
};

export function UserRequestDocuments({ requestId, userId }: UserRequestDocumentsProps) {
  const [documents, setDocuments] = useState<RequestDocumentSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      const res = await getResidentRequestDocuments({ userId, requestId });
      if (res.success && res.data) {
        setDocuments(res.data);
      }
      setLoading(false);
    };
    fetchDocs();
  }, [requestId, userId]);

  if (loading) return <div className="text-xs text-slate-400 mt-2">Cargando documentos...</div>;
  if (documents.length === 0) return null; // Si no hay nada, la UI se mantiene limpia

  return (
    <div className="mt-3 pt-3 border-t border-slate-100">
      <p className="text-xs font-semibold text-slate-800 mb-2">Documentos Adjuntos:</p>
      <div className="space-y-2">
        {documents.map((doc) => (
           <div key={doc.id} className="flex items-center justify-between bg-slate-50 border border-slate-100 p-2 rounded-lg">
              <div className="flex flex-col overflow-hidden mr-2">
                <span className="text-xs font-medium text-slate-700 truncate" title={doc.nombre_archivo}>{doc.nombre_archivo}</span>
                <span className="text-[10px] text-slate-400">{doc.tipo_documento}</span>
              </div>
              <a href={doc.url_archivo} target="_blank" rel="noreferrer">
                 <Button variant="outline" size="sm" className="h-6 text-[10px] px-2 bg-white">
                   Descargar
                 </Button>
              </a>
           </div>
        ))}
      </div>
    </div>
  );
}
