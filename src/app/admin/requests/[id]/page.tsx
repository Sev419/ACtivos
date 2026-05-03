import { getAdminRequestById } from "@/actions/admin-requests";
import { RequestActionForm } from "./RequestActionForm";
import { RequestDocumentsPanel } from "@/components/admin/RequestDocumentsPanel";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, MessageSquare, Files, Settings2, Info, Route, Phone, Mail, Building2 } from "lucide-react";

type RequestStatus = "recibida" | "en_revision" | "requiere_info" | "aprobada" | "rechazada" | "cerrada";

const statusLabels: Record<RequestStatus, string> = {
  recibida: "Recibida",
  en_revision: "En revisión",
  requiere_info: "Requiere información",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
  cerrada: "Cerrada",
};

const guidanceByStatus: Record<RequestStatus, string> = {
  recibida: "Revise la solicitud y márquela como En revisión.",
  en_revision: "Responda al residente o solicite información adicional.",
  requiere_info: "Contacte al residente por el canal disponible.",
  aprobada: "Verifique la respuesta y cierre el ticket si ya fue atendido.",
  rechazada: "Verifique la respuesta y cierre el ticket si ya fue atendido.",
  cerrada: "Este ticket está en historial y no requiere acción.",
};

const resolutionSteps: { label: string; statuses: RequestStatus[] }[] = [
  { label: "Recibida", statuses: ["recibida"] },
  { label: "En revisión", statuses: ["en_revision"] },
  { label: "Decisión / Información", statuses: ["requiere_info", "aprobada", "rechazada"] },
  { label: "Cerrada", statuses: ["cerrada"] },
];

function normalizeStatus(status: string): RequestStatus {
  if (
    status === "recibida" ||
    status === "en_revision" ||
    status === "requiere_info" ||
    status === "aprobada" ||
    status === "rechazada" ||
    status === "cerrada"
  ) {
    return status;
  }

  return "recibida";
}

function getCurrentStepIndex(status: RequestStatus) {
  return resolutionSteps.findIndex((step) => step.statuses.includes(status));
}

function getContactPreference(email?: string | null, phone?: string | null) {
  if (email && phone) return "Correo o teléfono disponibles";
  if (email) return "Canal sugerido: correo electrónico";
  if (phone) return "Canal sugerido: teléfono";
  return "Sin canal de contacto registrado";
}

export default async function RequestDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await getAdminRequestById({ requestId: id });

  if (!res.success || !res.data) {
    return <div className="p-8 text-red-500 text-center font-medium">Error: Ticket no encontrado o no está autorizado.</div>;
  }

  const req = res.data;
  const currentStatus = normalizeStatus(req.estado);
  const currentStepIndex = getCurrentStepIndex(currentStatus);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div className="flex items-center space-x-4">
          <Link href={`/admin/requests?bandeja=${currentStatus === "cerrada" || currentStatus === "rechazada" ? "historial" : "entrantes"}`}>
            <Button variant="ghost" size="icon" className="hover:bg-slate-200">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Ticket <span className="font-mono text-slate-500 text-xl">#{req.id.slice(0, 8)}</span>
              </h1>
              <StatusBadge status={req.estado} />
            </div>
            <p className="text-sm text-slate-500 flex items-center gap-1">
              <Info className="w-4 h-4" />
              Radicado el {new Date(req.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Route className="w-5 h-5 text-blue-600" />
              Ruta de gestión
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {resolutionSteps.map((step, index) => {
                const isCurrent = index === currentStepIndex;
                const isDone = index < currentStepIndex;
                return (
                  <div
                    key={step.label}
                    className={`rounded-xl border p-3 text-sm ${
                      isCurrent
                        ? "border-blue-200 bg-blue-50 text-blue-900"
                        : isDone
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? "bg-blue-600 text-white"
                          : isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-200 text-slate-500"
                      }`}>
                        {index + 1}
                      </span>
                      <span className="font-semibold">{step.label}</span>
                    </div>
                    <p className="mt-2 text-xs">
                      {isCurrent ? "Paso actual" : isDone ? "Completado" : "Pendiente"}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-lg border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800">
              <span className="font-semibold">Siguiente acción sugerida: </span>
              {guidanceByStatus[currentStatus]}
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Información de la Solicitud
            </h2>
            <div className="grid grid-cols-2 gap-y-4 text-sm bg-slate-50 p-4 rounded-lg border border-slate-100">
              <div>
                <p className="text-slate-500 font-medium mb-1">Tipo de Solicitud</p>
                <p className="font-medium text-slate-900">{req.tipo_solicitud}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium mb-1">Prioridad Asignada</p>
                <PriorityBadge priority={req.prioridad} />
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-200">
                <p className="text-slate-500 font-medium mb-2">Descripción detallada</p>
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{req.descripcion}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <ActivityIcon /> Historial de novedades
            </h2>
            <div className="space-y-4">
              {req.messages.map((msg) => {
                const isAdmin = msg.sender_type === "admin";
                const isBot = msg.sender_type === "bot";
                return (
                  <div key={msg.id} className={`flex flex-col ${isAdmin ? "items-end" : "items-start"}`}>
                    <p className="text-xs text-slate-400 mb-1 px-1">
                      {isAdmin ? "Tu respuesta" : isBot ? "Sistema automatizado" : req.user.nombre} · {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <div className={`p-3 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                      isAdmin ? "bg-slate-900 text-white rounded-tr-sm" :
                      isBot ? "bg-amber-50 text-amber-900 border border-amber-200 rounded-tl-sm" :
                      "bg-white border text-slate-800 rounded-tl-sm"
                    }`}>
                      {msg.message}
                    </div>
                  </div>
                );
              })}
              {req.messages.length === 0 && <p className="text-sm text-slate-500 text-center italic py-4">No hay historial disponible.</p>}
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Files className="w-5 h-5 text-blue-600" />
              Gestión documental
            </h2>
            <RequestDocumentsPanel requestId={req.id} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-slate-400" /> Contacto del residente
            </h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Nombre" value={req.user.nombre} />
              <InfoRow label="Documento" value={req.user.documento} />
              <InfoRow label="Edificio" value={req.building?.nombre || "No registrado"} icon={<Building2 className="w-4 h-4" />} />
              <InfoRow label="Unidad / apartamento" value="No registrado" />
              <InfoRow label="Correo" value={req.user.email || "No registrado"} icon={<Mail className="w-4 h-4" />} />
              <InfoRow label="Teléfono" value={req.user.telefono || "No registrado"} icon={<Phone className="w-4 h-4" />} />
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-xs text-slate-600">
                {getContactPreference(req.user.email, req.user.telefono)}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Settings2 className="w-32 h-32" />
            </div>
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2 relative z-10">
              <Settings2 className="w-5 h-5 text-blue-600" /> Acción administrativa
            </h3>
            <p className="text-xs text-slate-500 relative z-10">
              Estado actual: <span className="font-semibold">{statusLabels[currentStatus]}</span>
            </p>
            <div className="relative z-10">
              <RequestActionForm requestId={req.id} currentStatus={req.estado} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-slate-500 flex items-center gap-1">
        {icon}
        {label}
      </p>
      <p className="font-medium text-slate-900 break-words">{value}</p>
    </div>
  );
}

function ActivityIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
  );
}
