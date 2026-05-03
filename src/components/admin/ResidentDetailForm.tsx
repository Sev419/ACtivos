"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  resetResidentPassword,
  updateResident,
  type UpdateResidentInput,
} from "@/actions/admin-residents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResidentStatusActions } from "@/components/admin/ResidentStatusActions";

type Feedback = {
  type: "success" | "error";
  message: string;
};

type EditableResident = {
  id: string;
  nombre: string;
  documento: string;
  email: string | null;
  telefono: string | null;
  estado: string;
  codigo_usuario: string | null;
  unidad: string | null;
  canal_notificacion_preferido: string | null;
};

function getText(formData: FormData, key: keyof UpdateResidentInput) {
  return String(formData.get(key) || "").trim();
}

export function ResidentDetailForm({ resident }: { resident: EditableResident }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);
    const input: UpdateResidentInput = {
      nombre: getText(formData, "nombre"),
      documento: getText(formData, "documento"),
      codigo_usuario: getText(formData, "codigo_usuario"),
      unidad: getText(formData, "unidad"),
      email: getText(formData, "email") || null,
      telefono: getText(formData, "telefono") || null,
      canal_notificacion_preferido: getText(formData, "canal_notificacion_preferido"),
      estado: getText(formData, "estado"),
    };

    const result = await updateResident(resident.id, input);

    if (result.success) {
      setFeedback({ type: "success", message: "Residente actualizado" });
      router.refresh();
    } else {
      setFeedback({ type: "error", message: result.error || "No fue posible actualizar el residente." });
    }

    setLoading(false);
  };

  const handlePasswordReset = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setResetLoading(true);
    setFeedback(null);

    const formData = new FormData(form);
    const password = String(formData.get("password") || "").trim();
    const result = await resetResidentPassword(resident.id, password);

    if (result.success) {
      form.reset();
      setFeedback({ type: "success", message: "Contrasena temporal actualizada" });
      router.refresh();
    } else {
      setFeedback({ type: "error", message: result.error || "No fue posible actualizar la contrasena." });
    }

    setResetLoading(false);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleUpdate} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nombre">
            <Input name="nombre" required minLength={2} defaultValue={resident.nombre} />
          </Field>
          <Field label="Documento">
            <Input name="documento" required minLength={3} defaultValue={resident.documento} />
          </Field>
          <Field label="Codigo de usuario">
            <Input name="codigo_usuario" required minLength={3} defaultValue={resident.codigo_usuario || ""} />
          </Field>
          <Field label="Unidad / apartamento">
            <Input name="unidad" required defaultValue={resident.unidad || ""} />
          </Field>
          <Field label="Correo">
            <Input name="email" type="email" defaultValue={resident.email || ""} />
          </Field>
          <Field label="Telefono">
            <Input name="telefono" defaultValue={resident.telefono || ""} />
          </Field>
          <Field label="Canal preferido">
            <select
              name="canal_notificacion_preferido"
              required
              defaultValue={resident.canal_notificacion_preferido || "email"}
              className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            >
              <option value="email">Correo</option>
              <option value="telefono">Telefono</option>
              <option value="ambos">Ambos</option>
            </select>
          </Field>
          <Field label="Estado">
            <select
              name="estado"
              defaultValue={resident.estado}
              className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </Field>
        </div>

        <div className="flex flex-col sm:flex-row justify-between gap-3 border-t pt-4">
          <ResidentStatusActions residentId={resident.id} status={resident.estado} />
          <Button type="submit" disabled={loading} className="bg-slate-900">
            {loading ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </form>

      <form onSubmit={handlePasswordReset} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-slate-900">Resetear contrasena</h3>
          <p className="text-xs text-slate-500">No se muestra la contrasena actual. El nuevo valor se guarda como hash.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input name="password" type="password" required minLength={8} placeholder="NuevaTemporal123*" />
          <Button type="submit" disabled={resetLoading} variant="outline">
            {resetLoading ? "Actualizando..." : "Actualizar temporal"}
          </Button>
        </div>
      </form>

      {feedback && (
        <div className={`rounded-lg border p-3 text-sm ${
          feedback.type === "success"
            ? "border-emerald-100 bg-emerald-50 text-emerald-700"
            : "border-red-100 bg-red-50 text-red-700"
        }`}>
          {feedback.message}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}
