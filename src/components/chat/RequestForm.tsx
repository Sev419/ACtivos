"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface RequestFormProps {
  requestType: string;
  onSubmit: (description: string, category: string) => void;
  loading: boolean;
}

export function RequestForm({ onSubmit, loading }: RequestFormProps) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;
    onSubmit(description, category);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-3 mt-4 ml-11 w-full max-w-[280px] bg-white p-4 border rounded-xl shadow-sm">
      <div className="space-y-1">
        <Label className="text-xs font-semibold">Categoría</Label>
        <Select value={category} onValueChange={(val) => val && setCategory(val)}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Seleccione categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="plomeria">Plomería</SelectItem>
            <SelectItem value="electricidad">Electricidad</SelectItem>
            <SelectItem value="areas_comunes">Áreas Comunes</SelectItem>
            <SelectItem value="seguridad">Seguridad</SelectItem>
            <SelectItem value="otro">Otro</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="space-y-1">
        <Label className="text-xs font-semibold">Descripción del problema</Label>
        <Textarea 
          placeholder="Detalle exactamente la novedad..." 
          className="text-xs min-h-[80px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>
      <Button type="submit" size="sm" className="w-full bg-slate-900" disabled={loading || !description || !category}>
        {loading ? "Enviando..." : "Enviar Reporte"}
      </Button>
    </form>
  );
}
