"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !category || !location || !urgency) return;

    onSubmit(
      `Ubicación/Zona: ${location}\nUrgencia: ${urgency}\nDescripción: ${description}`,
      category
    );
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
            <SelectItem value="areas_comunes">Áreas comunes</SelectItem>
            <SelectItem value="seguridad">Seguridad</SelectItem>
            <SelectItem value="otro">Otro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="location" className="text-xs font-semibold">Apartamento, torre o zona</Label>
        <Input
          id="location"
          placeholder="Ej: Apto 502, parqueadero 12, lobby"
          className="h-8 text-xs"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs font-semibold">Urgencia</Label>
        <Select value={urgency} onValueChange={(val) => val && setUrgency(val)}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Seleccione urgencia" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="baja">Baja</SelectItem>
            <SelectItem value="media">Media</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
            <SelectItem value="critica">Crítica</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="space-y-1">
        <Label className="text-xs font-semibold">Describe qué necesitas</Label>
        <Textarea 
          placeholder="Cuéntanos qué ocurre o qué documento necesitas..." 
          className="text-xs min-h-[80px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      {description && category && location && urgency && (
        <div className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-[11px] text-slate-600">
          <p className="font-semibold text-slate-800">Resumen</p>
          <p>Categoría: {category}</p>
          <p>Ubicación: {location}</p>
          <p>Urgencia: {urgency}</p>
        </div>
      )}

      <Button type="submit" size="sm" className="w-full bg-slate-900" disabled={loading || !description || !category || !location || !urgency}>
        {loading ? "Enviando..." : "Enviar Reporte"}
      </Button>
    </form>
  );
}
