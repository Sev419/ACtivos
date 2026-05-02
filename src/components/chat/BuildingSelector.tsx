import { Button } from "@/components/ui/button";

interface BuildingSelectorProps {
  buildings: { id: string; nombre: string }[];
  onSelect: (id: string, nombre: string) => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function BuildingSelector({
  buildings,
  onSelect,
  loading = false,
  error = null,
  onRetry,
}: BuildingSelectorProps) {
  if (loading) {
    return <div className="text-sm text-slate-500 italic mt-2 animate-pulse">Cargando edificios...</div>;
  }

  if (error) {
    return (
      <div className="mt-4 ml-11 w-full max-w-xs rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
        <p>{error}</p>
        {onRetry && (
          <Button variant="outline" size="sm" className="mt-3 bg-white" onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    );
  }

  if (buildings.length === 0) {
    return (
      <div className="mt-4 ml-11 w-full max-w-xs rounded-xl border bg-white p-3 text-sm text-slate-500">
        No hay edificios activos disponibles en este momento.
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-2 mt-4 ml-11 w-full max-w-xs">
      <p className="text-xs text-slate-500 font-semibold mb-1">Por favor, elige tu edificio:</p>
      {buildings.map((b) => (
        <Button
          key={b.id}
          variant="outline"
          className="justify-start text-sm shadow-sm hover:border-slate-400 bg-white"
          onClick={() => onSelect(b.id, b.nombre)}
        >
          🏙️ {b.nombre}
        </Button>
      ))}
    </div>
  );
}
