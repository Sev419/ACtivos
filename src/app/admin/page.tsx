import { getAdminDashboardStats } from "@/actions/admin-requests";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { BarChart3, Clock, CheckCircle2, AlertCircle, FileText, Activity } from "lucide-react";

export default async function AdminDashboard() {
  const statsRes = await getAdminDashboardStats();

  if (!statsRes.success || !statsRes.data) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center space-y-2">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <p className="text-slate-900 font-semibold">Error cargando métricas</p>
          <p className="text-slate-500 text-sm">Verifique su conexión o intente recargar.</p>
        </div>
      </div>
    );
  }

  const { total, recibidas, enRevision, cerradas, ultimasSolicitudes } = statsRes.data;

  // Render Metric Cards
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Resumen Operativo</h1>
        <p className="text-slate-500 mt-1">Métricas en tiempo real de su edificio.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <Card className="shadow-sm border-slate-100 hover:border-blue-200 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600">Total Solicitudes</CardTitle>
            <Activity className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">{total}</div>
            <p className="text-xs text-slate-400 mt-1">Histórico completo</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-100 hover:border-amber-200 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600">Bandeja de Entrada</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">{recibidas}</div>
            <p className="text-xs text-slate-400 mt-1">Sin leer o procesar</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-100 hover:border-blue-200 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600">En Revisión</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{enRevision}</div>
            <p className="text-xs text-slate-400 mt-1">En proceso actual</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-100 hover:border-green-200 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-600">Completadas</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{cerradas}</div>
            <p className="text-xs text-slate-400 mt-1">Tickets finalizados</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-400" /> Flujo Reciente
            </h2>
          </div>
          
          <Card className="shadow-sm border-slate-100">
            <div className="divide-y divide-slate-100">
              {ultimasSolicitudes.map((req) => (
                <div key={req.id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="font-semibold text-slate-900 truncate">{req.user.nombre}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-slate-400 border bg-slate-50 px-1 rounded">#{req.id.slice(0, 8)}</span>
                      <span className="text-sm text-slate-500 truncate">{req.tipo_solicitud}</span>
                    </div>
                  </div>
                  <div>
                    <StatusBadge status={req.estado} />
                  </div>
                </div>
              ))}
              {ultimasSolicitudes.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                  <Activity className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                  <p>Bandeja limpia. No hay solicitudes nuevas recientes.</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Panel lateral - Estadísticas extras (Simuladas en MVP si aplican datos) */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
             <BarChart3 className="w-5 h-5 text-slate-400" /> Resumen de Eficiencia
          </h2>
          <Card className="shadow-sm border-slate-100 p-5 space-y-4">
             <div>
                <p className="text-sm text-slate-500 mb-1">Tasa de Resolución</p>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div className="bg-green-500 h-2.5 rounded-full" style={{ width: total > 0 ? `${(cerradas/total)*100}%` : '0%' }}></div>
                </div>
                <p className="text-xs text-slate-400 text-right mt-1">{total > 0 ? Math.round((cerradas/total)*100) : 0}% efectividad</p>
             </div>
             
             <div className="pt-4 border-t">
               <p className="text-sm text-slate-500 mb-1">Tiempo Promedio Respuesta</p>
               <div className="flex items-baseline gap-2">
                 <span className="text-2xl font-bold text-slate-900">~2.4</span>
                 <span className="text-sm text-slate-500">Horas</span>
               </div>
               <p className="text-[10px] text-slate-500 mt-1">*Esta es una métrica de muestra en esta versión MVP.</p>
             </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
