import { getAdminRequests } from "@/actions/admin-requests";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, FilterX, Inbox } from "lucide-react";
import Link from "next/link";

type RequestListItem = NonNullable<Awaited<ReturnType<typeof getAdminRequests>>["data"]>[number];
type RequestTray = "entrantes" | "tramite" | "historial";

const trayConfig: Record<RequestTray, { label: string; helper: string; states: string[] }> = {
  entrantes: {
    label: "Entrantes",
    helper: "Solicitudes recibidas pendientes de atención.",
    states: ["recibida"],
  },
  tramite: {
    label: "En trámite",
    helper: "Solicitudes en gestión administrativa.",
    states: ["en_revision", "requiere_info", "aprobada"],
  },
  historial: {
    label: "Historial",
    helper: "Solicitudes cerradas o rechazadas.",
    states: ["cerrada", "rechazada"],
  },
};

function parseTray(value: string | string[] | undefined): RequestTray {
  const tray = Array.isArray(value) ? value[0] : value;
  if (tray === "tramite" || tray === "historial") return tray;
  return "entrantes";
}

function parseSearch(value: string | string[] | undefined) {
  const search = Array.isArray(value) ? value[0] : value;
  return search?.trim() || "";
}

function belongsToTray(request: RequestListItem, tray: RequestTray) {
  return trayConfig[tray].states.includes(request.estado);
}

function matchesSearch(request: RequestListItem, query: string) {
  if (!query) return true;

  const normalized = query.toLowerCase();
  return [
    request.id,
    request.user.nombre,
    request.user.documento,
    request.tipo_solicitud,
    request.estado,
    request.prioridad,
  ].some((value) => value.toLowerCase().includes(normalized));
}

export default async function AdminRequests({
  searchParams,
}: {
  searchParams: Promise<{ bandeja?: string | string[]; q?: string | string[] }>;
}) {
  const params = await searchParams;
  const activeTray = parseTray(params.bandeja);
  const query = parseSearch(params.q);
  const { success, data: requests = [] } = await getAdminRequests();

  if (!success) {
    return <p className="text-red-500">Error obteniendo tickets.</p>;
  }

  const trayCounts = {
    entrantes: requests.filter((req) => belongsToTray(req, "entrantes")).length,
    tramite: requests.filter((req) => belongsToTray(req, "tramite")).length,
    historial: requests.filter((req) => belongsToTray(req, "historial")).length,
  };

  const visibleRequests = requests
    .filter((req) => belongsToTray(req, activeTray))
    .filter((req) => matchesSearch(req, query));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bandeja de Solicitudes</h1>
          <p className="text-slate-500 mt-1">Gestiona las solicitudes por etapa operativa del edificio.</p>
        </div>

        <form className="flex items-center gap-2 w-full md:w-auto" action="/admin/requests">
          <input type="hidden" name="bandeja" value={activeTray} />
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              name="q"
              className="pl-9 bg-white border-slate-200"
              placeholder="Buscar por residente, documento o ID..."
              defaultValue={query}
            />
          </div>
          <Button type="submit" variant="outline" className="shrink-0">
            Buscar
          </Button>
          <Link href={`/admin/requests?bandeja=${activeTray}`} title="Limpiar filtros">
            <Button type="button" variant="outline" size="icon" className="shrink-0">
              <FilterX className="w-4 h-4 text-slate-500" />
            </Button>
          </Link>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(Object.keys(trayConfig) as RequestTray[]).map((tray) => {
          const isActive = tray === activeTray;
          return (
            <Link key={tray} href={`/admin/requests?bandeja=${tray}${query ? `&q=${encodeURIComponent(query)}` : ""}`}>
              <div className={`rounded-xl border p-4 transition-colors ${
                isActive ? "bg-slate-900 text-white border-slate-900 shadow-sm" : "bg-white hover:bg-slate-50 border-slate-200"
              }`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={`text-sm font-bold ${isActive ? "text-white" : "text-slate-900"}`}>{trayConfig[tray].label}</p>
                    <p className={`text-xs mt-1 ${isActive ? "text-slate-300" : "text-slate-500"}`}>{trayConfig[tray].helper}</p>
                  </div>
                  <span className={`min-w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                    isActive ? "bg-white text-slate-900" : "bg-slate-100 text-slate-700"
                  }`}>
                    {trayCounts[tray]}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="bg-white border text-sm rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="font-semibold text-slate-900">{trayConfig[activeTray].label}</p>
            <p className="text-xs text-slate-500">{trayConfig[activeTray].states.join(", ")}</p>
          </div>
          <p className="text-xs text-slate-500">
            Mostrando {visibleRequests.length} de {trayCounts[activeTray]} solicitud(es)
          </p>
        </div>

        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[100px]">ID Ticket</TableHead>
              <TableHead>Residente</TableHead>
              <TableHead>Tipo de Novedad</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Prioridad</TableHead>
              <TableHead className="text-right">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRequests.map((req) => (
              <TableRow
                key={req.id}
                className={`${req.estado === "recibida" ? "bg-amber-50/50 hover:bg-amber-50" : "hover:bg-slate-50/50"} transition-colors`}
              >
                <TableCell className="font-mono text-xs text-slate-500">
                  {req.id.slice(0, 8)}
                  {req.estado === "recibida" && (
                    <span className="ml-2 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-700">
                      Nuevo
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="font-medium text-slate-900">{req.user.nombre}</div>
                  <div className="text-xs text-slate-400">CC: {req.user.documento}</div>
                </TableCell>
                <TableCell className="text-slate-700 font-medium">{req.tipo_solicitud}</TableCell>
                <TableCell>
                  <StatusBadge status={req.estado} />
                </TableCell>
                <TableCell>
                  <PriorityBadge priority={req.prioridad} />
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/requests/${req.id}`}>
                    <Button variant="outline" size="sm" className="font-medium text-blue-600 border-blue-100 bg-blue-50 hover:bg-blue-100 hover:text-blue-700">
                      Gestionar
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}

            {visibleRequests.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                    <Inbox className="w-12 h-12 text-slate-200 mb-3" />
                    <p className="text-lg font-medium text-slate-700">Bandeja sin solicitudes</p>
                    <p className="text-sm text-center">
                      No hay tickets para esta etapa{query ? " con el filtro aplicado" : ""}.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
