"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateResident } from "@/actions/chat-auth";

type ResidentSession = {
  id: string;
  nombre: string;
  tenant_id: string;
  building_id: string | null;
};

interface ResidentValidationFormProps {
  buildingId: string;
  onSuccess: (user: ResidentSession) => void;
  onError: (error: string) => void;
}

export function ResidentValidationForm({ buildingId, onSuccess, onError }: ResidentValidationFormProps) {
  const [document, setDocument] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!document.trim() || !emailOrPhone.trim()) {
      onError("Ingresa documento y correo o teléfono registrado.");
      return;
    }
    setLoading(true);
    
    const res = await validateResident({ buildingId, document, emailOrPhone });
    
    if (res.success && res.data) {
      onSuccess(res.data);
    } else {
      onError(res.error || "Validación fallida.");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4 mt-4 ml-11 w-full max-w-[280px] bg-white p-4 border rounded-xl shadow-sm">
      <div className="space-y-1">
        <Label htmlFor="document" className="text-xs">Documento de identidad</Label>
        <Input 
          id="document" 
          type="text" 
          placeholder="Ej: 101" 
          className="h-8 text-sm"
          value={document}
          onChange={(e) => setDocument(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="email" className="text-xs">Correo o teléfono registrado</Label>
        <Input 
          id="email" 
          type="text" 
          placeholder="Correo o teléfono registrado" 
          className="h-8 text-sm"
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
        />
      </div>
      <Button type="submit" size="sm" className="w-full bg-slate-900" disabled={loading || !document.trim() || !emailOrPhone.trim()}>
        {loading ? "Validando..." : "Validar"}
      </Button>
    </form>
  );
}
