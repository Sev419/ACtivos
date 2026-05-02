import { Badge } from "@/components/ui/badge";
import { UserRequestDocuments } from "./UserRequestDocuments";

interface Request {
  id: string;
  tipo_solicitud: string;
  estado: string;
  prioridad: string;
  created_at: Date;
  respuesta_admin?: string | null;
}

interface UserRequestsListProps {
  requests: Request[];
  userId: string;
}

export function UserRequestsList({ requests, userId }: UserRequestsListProps) {
  if (requests.length === 0) {
    return (
      <div className="mt-4 ml-11 w-full max-w-[280px] p-4 bg-white border border-slate-200 rounded-xl shadow-sm text-sm text-slate-500 text-center">
        No tienes solicitudes registradas en este edificio.
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-3 mt-4 ml-11 w-full max-w-[280px]">
      {requests.map((req) => (
        <div key={req.id} className="bg-white border p-3 rounded-xl shadow-sm space-y-2">
          <div className="flex justify-between items-start">
            <span className="font-mono text-xs font-semibold text-slate-700">#{req.id.slice(0, 8)}</span>
            <Badge variant={req.estado === 'cerrada' ? 'secondary' : req.estado === 'recibida' ? 'destructive' : 'default'} className="text-[10px] uppercase h-5">
              {req.estado}
            </Badge>
          </div>
          
          <div className="text-xs">
            <p className="font-medium text-slate-900">{req.tipo_solicitud}</p>
            <p className="text-slate-500">{new Date(req.created_at).toLocaleDateString()}</p>
          </div>

          <div className="pt-2 border-t border-slate-100">
            {req.respuesta_admin ? (
              <div className="bg-slate-50 p-2 rounded text-xs text-slate-700 border border-slate-100">
                <span className="font-semibold block mb-1">Respuesta de administración:</span>
                {req.respuesta_admin}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Tu solicitud aún está en revisión.</p>
            )}
          </div>

          <UserRequestDocuments requestId={req.id} userId={userId} />
        </div>
      ))}
    </div>
  );
}
