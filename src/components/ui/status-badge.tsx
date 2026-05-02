import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline", color?: string }> = {
  recibida: { label: "Recibida", variant: "destructive" },
  en_revision: { label: "En Revisión", variant: "default", color: "bg-blue-500 hover:bg-blue-600" },
  requiere_info: { label: "Requiere Información", variant: "outline", color: "text-amber-600 border-amber-600" },
  aprobada: { label: "Aprobada", variant: "default", color: "bg-green-600 hover:bg-green-700" },
  rechazada: { label: "Rechazada", variant: "secondary" },
  cerrada: { label: "Cerrada", variant: "secondary" },
};

export function StatusBadge({ status, className }: { status: string, className?: string }) {
  const normStatus = status.toLowerCase();
  const config = STATUS_MAP[normStatus] || { label: status, variant: "outline" };

  return (
    <Badge variant={config.variant} className={`${config.color || ""} ${className || ""}`}>
      {config.label}
    </Badge>
  );
}
