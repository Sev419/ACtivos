import { getAdminRequests } from "@/actions/admin-requests";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, FilterX, Inbox } from "lucide-react";
import Link from "next/link";

export default async function AdminRequests() {
  const { success, data: requests } = await getAdminRequests();

  if (!success) {
    return <p className="text-red-500">Error obteniendo tickets.</p>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bandeja de Solicitudes</h1>
          <p className="text-slate-500 mt-1">Gestione y de seguimiento a todos los procesos del edificio.</p>
        </div>
        
        {/* Filtros simples visuales para MVP */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9 bg-white border-slate-200" placeholder="Buscar por documento o ID..." />
          </div>
          <Button variant="outline" size="icon" className="shrink-0" title="Limpiar Filtros">
             <FilterX className="w-4 h-4 text-slate-500" />
          </Button>
        </div>
      </div>

      <div className="bg-white border text-sm rounded-xl overflow-hidden shadow-sm">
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
            {requests?.map((req) => (
              <TableRow key={req.id} className="hover:bg-slate-50/50 transition-colors">
                <TableCell className="font-mono text-xs text-slate-500">
                  {req.id.slice(0, 8)}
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
                    <Button variant="outline" size="sm" className="font-medium text-blue-600 border-blue-100 bg-blue-50 hover:bg-blue-100 hover:text-blue-700">Gestionar</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
            
            {requests?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                    <Inbox className="w-12 h-12 text-slate-200 mb-3" />
                    <p className="text-lg font-medium text-slate-700">Sin Resultados</p>
                    <p className="text-sm">No existen solicitudes bajo estos parámetros.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {requests && requests.length > 0 && (
          <div className="p-3 border-t bg-slate-50 text-xs text-slate-500 text-right">
            Mostrando {requests.length} resultado(s)
          </div>
        )}
      </div>
    </div>
  );
}
