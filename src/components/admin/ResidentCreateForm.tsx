"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createResident, type CreateResidentInput } from "@/actions/admin-residents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Feedback = {
  type: "success" | "error";
  message: string;
};

function getText(formData: FormData, key: keyof CreateResidentInput) {
  return String(formData.get(key) || "").trim();
}

export function ResidentCreateForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);
    const input: CreateResidentInput = {
      nombre: getText(formData, "nombre"),
      documento: getText(formData, "documento"),
      codigo_usuario: getText(formData, "codigo_usuario"),
      unidad: getText(formData, "unidad"),
      email: getText(formData, "email") || null,
      telefono: getText(formData, "telefono") || null,
      canal_notificacion_preferido: getText(formData, "canal_notificacion_preferido"),
      password: getText(formData, "password"),
      estado: getText(formData, "estado"),
    };

    const result = await createResident(input);

    if (result.success && result.data) {
      setFeedback({ type: "success", message: "Residente creado" });
      router.push(`/admin/residents/${result.data.id}`);
      router.refresh();
    } else {
      setFeedback({ type: "error", message: result.error || "No fue posible crear el residente." });
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Nombre">
          <Input name="nombre" required minLength={2} placeholder="Nombre completo" />
        </Field>
        <Field label="Documento">
          <Input name="documento" required minLength={3} placeholder="Documento de identidad" />
        </Field>
        <Field label="Codigo de usuario">
          <Input name="codigo_usuario" required minLength={3} placeholder="PINOS-199" />
        </Field>
        <Field label="Unidad / apartamento">
          <Input name="unidad" required placeholder="Apto 199" />
        </Field>
        <Field label="Correo">
          <Input name="email" type="email" placeholder="residente@activos.local" />
        </Field>
        <Field label="Telefono">
          <Input name="telefono" placeholder="3000000199" />
        </Field>
        <Field label="Canal preferido">
          <select
            name="canal_notificacion_preferido"
            required
            defaultValue="email"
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
            defaultValue="activo"
            className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          >
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </Field>
        <Field label="Contrasena temporal">
          <Input name="password" type="password" required minLength={8} placeholder="Temporal123*" />
        </Field>
      </div>

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">
        El residente se creara dentro del edificio asociado a tu sesion administrativa. No se solicita tenant ni edificio.
      </div>

      {feedback && (
        <div className={`rounded-lg border p-3 text-sm ${
          feedback.type === "success"
            ? "border-emerald-100 bg-emerald-50 text-emerald-700"
            : "border-red-100 bg-red-50 text-red-700"
        }`}>
          {feedback.message}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={loading} className="bg-slate-900">
          {loading ? "Creando..." : "Crear residente"}
        </Button>
      </div>
    </form>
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
