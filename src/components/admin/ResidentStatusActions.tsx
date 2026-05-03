"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { activateResident, deactivateResident } from "@/actions/admin-residents";
import { Button } from "@/components/ui/button";

export function ResidentStatusActions({
  residentId,
  status,
  compact = false,
}: {
  residentId: string;
  status: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const isActive = status === "activo";

  const handleToggle = async () => {
    setLoading(true);
    setFeedback(null);

    const result = isActive
      ? await deactivateResident(residentId)
      : await activateResident(residentId);

    if (result.success) {
      setFeedback(isActive ? "Residente desactivado" : "Residente activado");
      router.refresh();
    } else {
      setFeedback(result.error || "No fue posible actualizar el residente.");
    }

    setLoading(false);
  };

  return (
    <div className={compact ? "flex items-center gap-2" : "space-y-2"}>
      <Button
        type="button"
        variant={isActive ? "outline" : "default"}
        size={compact ? "sm" : "default"}
        onClick={handleToggle}
        disabled={loading}
        className={isActive ? "text-amber-700 border-amber-200 bg-amber-50 hover:bg-amber-100" : "bg-slate-900"}
      >
        {loading ? "Procesando..." : isActive ? "Desactivar" : "Activar"}
      </Button>
      {feedback && !compact && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600">
          {feedback}
        </p>
      )}
    </div>
  );
}
