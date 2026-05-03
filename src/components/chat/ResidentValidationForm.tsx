"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateResident } from "@/actions/chat-auth";

const INVALID_RESIDENT_CREDENTIALS = "Credenciales inválidas o no pertenece a este edificio.";

type ResidentSession = {
  id: string;
  nombre: string;
  tenant_id: string;
  building_id: string | null;
  documento: string;
  email: string | null;
  telefono: string | null;
  codigo_usuario: string | null;
  unidad: string | null;
  canal_notificacion_preferido: string | null;
  must_change_password: boolean;
};

interface ResidentValidationFormProps {
  buildingId: string;
  onSuccess: (user: ResidentSession) => void;
  onError: (error: string) => void;
}

export function ResidentValidationForm({ buildingId, onSuccess, onError }: ResidentValidationFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const canSubmit = Boolean(identifier.trim() && contact.trim() && password);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!canSubmit) {
      onError(INVALID_RESIDENT_CREDENTIALS);
      return;
    }

    setLoading(true);

    const res = await validateResident({
      buildingId,
      identifier,
      contact,
      password,
    });

    if (res.success && res.data) {
      onSuccess(res.data);
    } else {
      onError(res.error || INVALID_RESIDENT_CREDENTIALS);
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4 mt-4 ml-11 w-full max-w-[300px] bg-white p-4 border rounded-xl shadow-sm">
      <div className="space-y-1">
        <Label htmlFor="resident-identifier" className="text-xs">Código de usuario o documento</Label>
        <Input
          id="resident-identifier"
          type="text"
          placeholder="Ej: PINOS-101 o 101"
          className="h-8 text-sm"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="resident-contact" className="text-xs">Correo o celular registrado</Label>
        <Input
          id="resident-contact"
          type="text"
          placeholder="Correo o celular registrado"
          className="h-8 text-sm"
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="resident-password" className="text-xs">Contraseña</Label>
        <Input
          id="resident-password"
          type="password"
          placeholder="Contraseña"
          className="h-8 text-sm"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>
      <Button type="submit" size="sm" className="w-full bg-slate-900" disabled={loading || !canSubmit}>
        {loading ? "Validando..." : "Validar"}
      </Button>
    </form>
  );
}
