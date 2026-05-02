import { getAdminRequestById } from "@/actions/admin-requests";
import { RequestActionForm } from "./RequestActionForm";
import { RequestDocumentsPanel } from "@/components/admin/RequestDocumentsPanel";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, MessageSquare, Files, Settings2, Info } from "lucide-react";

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

  // Header Title
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div className="flex items-center space-x-4">
          <Link href="/admin/requests">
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
              <Info className="w-4 h-4"/> 
              Radicado el {new Date(req.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* PRIMARY COLUMN */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Detalles Solicitud */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-blue-600"/> 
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
                <p className="text-slate-500 font-medium mb-2">Descripción Detallada</p>
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{req.descripcion}</p>
              </div>
            </div>
          </div>

          {/* Historial Menajes */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <ActivityIcon /> Historial de Novedades
            </h2>
            <div className="space-y-4">
              {req.messages.map((msg) => {
                const isAdmin = msg.sender_type === 'admin';
                const isBot = msg.sender_type === 'bot';
                return (
                  <div key={msg.id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                    <p className="text-xs text-slate-400 mb-1 px-1">
                      {isAdmin ? 'Tu Respuesta' : isBot ? 'Sistema Automatizado' : req.user.nombre} • {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                    <div className={`p-3 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                      isAdmin ? 'bg-slate-900 text-white rounded-tr-sm' : 
                      isBot ? 'bg-amber-50 text-amber-900 border border-amber-200 rounded-tl-sm' : 
                      'bg-white border text-slate-800 rounded-tl-sm'
                    }`}>
                      {msg.message}
                    </div>
                  </div>
                )
              })}
              {req.messages.length === 0 && <p className="text-sm text-slate-500 text-center italic py-4">No hay historial disponible.</p>}
            </div>
          </div>

          {/* Documentos */}
          <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Files className="w-5 h-5 text-blue-600"/>
              Gestión Documental
            </h2>
            <RequestDocumentsPanel requestId={req.id} />
          </div>
          
        </div>

        {/* SECONDARY SIDEBAR */}
        <div className="space-y-6">
          
          {/* Info Residente */}
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
               <User className="w-5 h-5 text-slate-400"/> Perfil del Residente
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Nombre Completo</p>
                <p className="font-medium text-slate-900">{req.user.nombre}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Documento de Identidad</p>
                <p className="font-medium text-slate-900">{req.user.documento}</p>
              </div>
              {req.user.email && (
                <div>
                  <p className="text-xs text-slate-500">Correo Electrónico</p>
                  <p className="font-medium text-slate-900 truncate">{req.user.email}</p>
                </div>
              )}
              {req.user.telefono && (
                <div>
                  <p className="text-xs text-slate-500">Teléfono</p>
                  <p className="font-medium text-slate-900">{req.user.telefono}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Box */}
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Settings2 className="w-32 h-32" />
             </div>
             <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4 relative z-10">
               <Settings2 className="w-5 h-5 text-blue-600"/> Acción Administrativa
             </h3>
             <div className="relative z-10">
               <RequestActionForm requestId={req.id} currentStatus={req.estado} />
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function ActivityIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
  );
}
