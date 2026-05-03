import Link from "next/link";
import { Search, UserPlus, Users } from "lucide-react";
import { getAdminResidents, type ResidentListItem } from "@/actions/admin-residents";
import { ResidentStatusActions } from "@/components/admin/ResidentStatusActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type ResidentStateFilter = "todos" | "activo" | "inactivo";

function parseSearch(value: string | string[] | undefined) {
  const search = Array.isArray(value) ? value[0] : value;
  return search?.trim() || "";
}

function parseState(value: string | string[] | undefined): ResidentStateFilter {
  const state = Array.isArray(value) ? value[0] : value;
  if (state === "activo" || state === "inactivo") return state;
  return "todos";
}

function filterByState(resident: ResidentListItem, state: ResidentStateFilter) {
  return state === "todos" || resident.estado === state;
}

function formatDate(value: Date | null) {
  if (!value) return "Sin acceso";
  return new Date(value).toLocaleString();
}

function statusClasses(status: string) {
  return status === "activo"
    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
    : "bg-slate-100 text-slate-600 border-slate-200";
}

export default async function AdminResidentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; estado?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = parseSearch(params.q);
  const state = parseState(params.estado);
  const result = await getAdminResidents({ query });

  if (!result.success || !result.data) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-red-700">
        {result.error || "No fue posible cargar residentes."}
      </div>
    );
  }

  const residents = result.data;
  const visibleResidents = residents.filter((resident) => filterByState(resident, state));
  const activeCount = residents.filter((resident) => resident.estado === "activo").length;
  const inactiveCount = residents.filter((resident) => resident.estado === "inactivo").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Usuarios residentes</h1>
          <p className="text-slate-500 mt-1">Gestiona residentes del edificio asociado a tu sesion.</p>
        </div>
        <Link href="/admin/residents/new">
          <Button className="bg-slate-900">
            <UserPlus className="w-4 h-4" />
            Crear residente
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Metric label="Total" value={residents.length} />
        <Metric label="Activos" value={activeCount} />
        <Metric label="Inactivos" value={inactiveCount} />
      </div>

      <form className="flex flex-col lg:flex-row gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm" action="/admin/residents">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            name="q"
            className="pl-9 bg-white"
            placeholder="Buscar por nombre, documento, codigo, unidad, correo o telefono..."
            defaultValue={query}
          />
        </div>
        <select
          name="estado"
          defaultValue={state}
          className="h-8 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        >
          <option value="todos">Todos</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
        </select>
        <Button type="submit" variant="outline">Filtrar</Button>
        <Link href="/admin/residents">
          <Button type="button" variant="ghost">Limpiar</Button>
        </Link>
      </form>

      <div className="bg-white border text-sm rounded-xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Codigo</TableHead>
              <TableHead>Unidad</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Canal</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Ultimo acceso</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleResidents.map((resident) => (
              <TableRow key={resident.id} className="hover:bg-slate-50/70">
                <TableCell>
                  <div className="font-semibold text-slate-900">{resident.nombre}</div>
                  <div className="text-xs text-slate-400">{resident.email || "Sin correo"}</div>
                </TableCell>
                <TableCell>{resident.documento}</TableCell>
                <TableCell className="font-mono text-xs">{resident.codigo_usuario || "Sin codigo"}</TableCell>
                <TableCell>{resident.unidad || "Sin unidad"}</TableCell>
                <TableCell>
                  <div>{resident.telefono || "Sin telefono"}</div>
                  <div className="text-xs text-slate-400">{resident.email || "Sin correo"}</div>
                </TableCell>
                <TableCell>{resident.canal_notificacion_preferido || "No definido"}</TableCell>
                <TableCell>
                  <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${statusClasses(resident.estado)}`}>
                    {resident.estado}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-slate-500">{formatDate(resident.last_login_at)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/admin/residents/${resident.id}`}>
                      <Button variant="outline" size="sm">Gestionar</Button>
                    </Link>
                    <ResidentStatusActions residentId={resident.id} status={resident.estado} compact />
                  </div>
                </TableCell>
              </TableRow>
            ))}

            {visibleResidents.length === 0 && (
              <TableRow>
                <TableCell colSpan={9}>
                  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                    <Users className="w-12 h-12 text-slate-200 mb-3" />
                    <p className="text-lg font-medium text-slate-700">No hay residentes para mostrar</p>
                    <p className="text-sm text-center">Ajusta el filtro o crea un residente nuevo.</p>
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

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
