import Link from "next/link";
import { ArrowLeft, Clock, KeyRound, UserRound } from "lucide-react";
import { getAdminResidentById } from "@/actions/admin-residents";
import { ResidentDetailForm } from "@/components/admin/ResidentDetailForm";
import { Button } from "@/components/ui/button";

function formatDate(value: Date | null) {
  if (!value) return "Sin registro";
  return new Date(value).toLocaleString();
}

export default async function ResidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getAdminResidentById(id);

  if (!result.success || !result.data) {
    return (
      <div className="space-y-4">
        <Link href="/admin/residents">
          <Button variant="ghost">
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Button>
        </Link>
        <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-red-700">
          {result.error || "Residente no encontrado."}
        </div>
      </div>
    );
  }

  const resident = result.data;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/residents">
            <Button variant="ghost" size="icon" className="hover:bg-slate-200">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <UserRound className="w-7 h-7 text-slate-400" />
              {resident.nombre}
            </h1>
            <p className="text-slate-500 mt-1">
              {resident.codigo_usuario || "Sin codigo"} · {resident.unidad || "Sin unidad"}
            </p>
          </div>
        </div>
        <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${
          resident.estado === "activo"
            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
            : "bg-slate-100 text-slate-600 border-slate-200"
        }`}>
          {resident.estado}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Datos del residente</h2>
          <ResidentDetailForm resident={resident} />
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-slate-400" />
              Actividad
            </h3>
            <InfoRow label="Ultimo acceso" value={formatDate(resident.last_login_at)} />
            <InfoRow label="Creado" value={formatDate(resident.created_at)} />
            <InfoRow label="Actualizado" value={formatDate(resident.updated_at)} />
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-800">
            <h3 className="font-bold flex items-center gap-2 mb-2">
              <KeyRound className="w-5 h-5" />
              Seguridad
            </h3>
            <p>No se muestra el password hash ni la contrasena actual. Al resetear, el residente quedara marcado para cambio obligatorio.</p>
            <p className="mt-2 text-xs">
              Ultimo reset: {formatDate(resident.password_reset_at)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-slate-100 py-2 last:border-b-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-medium text-slate-900">{value}</p>
    </div>
  );
}
