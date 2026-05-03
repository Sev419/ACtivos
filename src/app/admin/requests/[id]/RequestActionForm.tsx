"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateRequestStatus, respondToRequest } from "@/actions/admin-requests";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const closedStatuses = ["cerrada", "rechazada"];

export function RequestActionForm({ requestId, currentStatus }: { requestId: string; currentStatus: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const isClosed = status === "cerrada";

  const refreshDetail = () => {
    router.refresh();
  };

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    setLoading(true);
    setFeedback(null);

    const res = await updateRequestStatus({ requestId, status: newStatus });
    if (res.success) {
      setFeedback({
        type: "success",
        message: newStatus === "cerrada"
          ? "Ticket cerrado. Ahora aparecerá en Historial."
          : "Estado actualizado correctamente.",
      });
      refreshDetail();
    } else {
      setStatus(currentStatus);
      setFeedback({ type: "error", message: res.error || "No fue posible actualizar el estado." });
    }

    setLoading(false);
  };

  const handleResponseSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const formResponse = String(formData.get("response") || response).trim();
    if (!formResponse) return;

    setLoading(true);
    setFeedback(null);
    const res = await respondToRequest({ requestId, response: formResponse });

    if (res.success) {
      setResponse("");
      setFeedback({ type: "success", message: "Respuesta enviada al historial del residente." });
      refreshDetail();
    } else {
      setFeedback({ type: "error", message: res.error || "No fue posible responder la solicitud." });
    }

    setLoading(false);
  };

  return (
    <div className="space-y-5 mt-4">
      {isClosed && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          Este ticket está cerrado. Permanece disponible como consulta en Historial.
        </div>
      )}

      <div className="space-y-2">
        <h3 className="font-semibold text-slate-800">Actualizar estado</h3>
        <p className="text-xs text-slate-500">
          Al pasar a Cerrada, la solicitud saldrá de la bandeja principal y quedará en Historial.
        </p>
        <select
          value={status}
          onChange={(event) => {
            void handleStatusChange(event.target.value);
          }}
          disabled={loading}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="recibida">Recibida</option>
          <option value="en_revision">En revisión</option>
          <option value="requiere_info">Requiere información</option>
          <option value="aprobada">Aprobada</option>
          <option value="rechazada">Rechazada</option>
          <option value="cerrada">Cerrada</option>
        </select>
      </div>

      <div className="pt-4 border-t">
        <h3 className="font-semibold text-slate-800 mb-2">Respuesta administrativa</h3>
        <form onSubmit={handleResponseSubmit} className="space-y-3">
          <Textarea
            name="response"
            placeholder={closedStatuses.includes(status) ? "Agregar nota de cierre o consulta..." : "Escribir mensaje al residente..."}
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            onInput={(e) => setResponse(e.currentTarget.value)}
            className="bg-white min-h-[100px]"
            disabled={loading}
          />
          <Button type="submit" disabled={loading} className="bg-slate-900 w-full">
            {loading ? "Procesando..." : "Responder y registrar"}
          </Button>
        </form>
      </div>

      {feedback && (
        <div className={`rounded-lg border p-3 text-xs ${
          feedback.type === "success"
            ? "border-emerald-100 bg-emerald-50 text-emerald-700"
            : "border-red-100 bg-red-50 text-red-700"
        }`}>
          {feedback.message}
        </div>
      )}
    </div>
  );
}
