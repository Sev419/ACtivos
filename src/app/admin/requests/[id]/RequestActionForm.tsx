"use client";
import { useState } from "react";
import { updateRequestStatus, respondToRequest } from "@/actions/admin-requests";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function RequestActionForm({ requestId, currentStatus }: { requestId: string, currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    setLoading(true);
    await updateRequestStatus({ requestId, status: newStatus });
    setLoading(false);
    window.location.reload();
  };

  const handleResponseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!response) return;
    setLoading(true);
    await respondToRequest({ requestId, response });
    setResponse("");
    setLoading(false);
    window.location.reload();
  };

  return (
    <div className="space-y-6 mt-6 p-6 border rounded-lg bg-slate-50">
      <div className="space-y-2">
        <h3 className="font-semibold text-slate-800">Actualizar Estado</h3>
        <Select value={status} onValueChange={(val) => val && handleStatusChange(val)} disabled={loading}>
          <SelectTrigger className="w-[200px] bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recibida">Recibida</SelectItem>
            <SelectItem value="en_revision">En Revisión</SelectItem>
            <SelectItem value="requiere_info">Requiere Información</SelectItem>
            <SelectItem value="aprobada">Aprobada</SelectItem>
            <SelectItem value="rechazada">Rechazada</SelectItem>
            <SelectItem value="cerrada">Cerrada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="pt-4 border-t">
        <h3 className="font-semibold text-slate-800 mb-2">Enviar Respuesta</h3>
        <form onSubmit={handleResponseSubmit} className="space-y-3">
          <Textarea 
            placeholder="Escribir mensaje al residente..." 
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            className="bg-white min-h-[100px]"
            required
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !response} className="bg-slate-900">
            {loading ? "Enviando..." : "Responder y Notificar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
