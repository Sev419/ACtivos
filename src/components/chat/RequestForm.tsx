"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { ChatOption } from "./OptionsSelector";

type RequestFlow = Exclude<ChatOption, "CONSULTAR_ESTADO">;

interface RequestFormProps {
  requestType: RequestFlow;
  onSubmit: (description: string, category: string) => void;
  onCancel: () => void;
  loading: boolean;
}

const flowCopy: Record<RequestFlow, { title: string; helper: string; submitLabel: string }> = {
  MANTENIMIENTO: {
    title: "Reportar daño o mantenimiento",
    helper: "Cuéntanos qué ocurre, dónde está pasando y qué tan urgente es.",
    submitLabel: "Enviar reporte",
  },
  DOCUMENTOS: {
    title: "Solicitar documentos",
    helper: "Selecciona el documento y dinos para qué trámite lo necesitas.",
    submitLabel: "Enviar solicitud documental",
  },
  CONVIVENCIA: {
    title: "Solicitud de convivencia",
    helper: "Describe la situación con datos claros para que administración pueda intervenir.",
    submitLabel: "Enviar solicitud",
  },
  AUTORIZACION: {
    title: "Autorización o ingreso",
    helper: "Registra visitantes, proveedores, mudanzas o accesos temporales.",
    submitLabel: "Enviar autorización",
  },
  CONTACTO_ADMIN: {
    title: "Contactar administración",
    helper: "Envía un mensaje directo al equipo administrativo del edificio.",
    submitLabel: "Enviar mensaje",
  },
};

const documentLabels: Record<string, string> = {
  certificado_residencia: "Certificado de residencia",
  paz_y_salvo: "Paz y salvo",
  reglamento_propiedad: "Reglamento de propiedad",
  informacion_administrativa: "Información administrativa",
  otro_documento: "Otro documento",
};

function formatValue(value: string) {
  return value.trim();
}

export function RequestForm({ requestType, onSubmit, onCancel, loading }: RequestFormProps) {
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState("");
  const [description, setDescription] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [motive, setMotive] = useState("");
  const [destination, setDestination] = useState("");
  const [preferredChannel, setPreferredChannel] = useState("");
  const [authorizedPerson, setAuthorizedPerson] = useState("");
  const [authorizationDate, setAuthorizationDate] = useState("");

  const copy = flowCopy[requestType];

  const isComplete = useMemo(() => {
    if (requestType === "MANTENIMIENTO") {
      return Boolean(category && location.trim() && urgency && description.trim());
    }

    if (requestType === "DOCUMENTOS") {
      return Boolean(documentType && motive.trim() && destination.trim() && preferredChannel);
    }

    if (requestType === "CONVIVENCIA") {
      return Boolean(category && location.trim() && urgency && description.trim());
    }

    if (requestType === "AUTORIZACION") {
      return Boolean(category && authorizedPerson.trim() && authorizationDate && description.trim());
    }

    return Boolean(motive.trim() && description.trim());
  }, [
    authorizationDate,
    authorizedPerson,
    category,
    description,
    destination,
    documentType,
    location,
    motive,
    preferredChannel,
    requestType,
    urgency,
  ]);

  const structuredDescription = useMemo(() => {
    if (requestType === "MANTENIMIENTO") {
      return [
        "Categoría: Reporte de daño o mantenimiento",
        `Tipo de novedad: ${formatValue(category)}`,
        `Ubicación/Zona: ${formatValue(location)}`,
        `Urgencia: ${formatValue(urgency)}`,
        `Descripción: ${formatValue(description)}`,
      ].join("\n");
    }

    if (requestType === "DOCUMENTOS") {
      return [
        "Categoría: Solicitud de documento",
        `Documento solicitado: ${documentLabels[documentType] || formatValue(documentType)}`,
        `Motivo: ${formatValue(motive)}`,
        `Destino: ${formatValue(destination)}`,
        `Canal preferido: ${formatValue(preferredChannel)}`,
        `Observaciones: ${formatValue(description) || "Sin observaciones adicionales"}`,
      ].join("\n");
    }

    if (requestType === "CONVIVENCIA") {
      return [
        "Categoría: Solicitud de convivencia",
        `Tipo de situación: ${formatValue(category)}`,
        `Ubicación/Zona: ${formatValue(location)}`,
        `Urgencia: ${formatValue(urgency)}`,
        `Descripción: ${formatValue(description)}`,
      ].join("\n");
    }

    if (requestType === "AUTORIZACION") {
      return [
        "Categoría: Autorización o ingreso",
        `Tipo de autorización: ${formatValue(category)}`,
        `Persona autorizada: ${formatValue(authorizedPerson)}`,
        `Fecha: ${formatValue(authorizationDate)}`,
        `Observaciones: ${formatValue(description)}`,
      ].join("\n");
    }

    return [
      "Categoría: Contacto con administración",
      `Motivo: ${formatValue(motive)}`,
      `Mensaje: ${formatValue(description)}`,
    ].join("\n");
  }, [
    authorizationDate,
    authorizedPerson,
    category,
    description,
    destination,
    documentType,
    location,
    motive,
    preferredChannel,
    requestType,
    urgency,
  ]);

  const submitCategory = useMemo(() => {
    if (requestType === "DOCUMENTOS") return documentLabels[documentType] || "Solicitud documental";
    if (requestType === "CONTACTO_ADMIN") return "Contacto administración";
    return category || flowCopy[requestType].title;
  }, [category, documentType, requestType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete) return;
    onSubmit(structuredDescription, submitCategory);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-3 mt-4 ml-11 w-full max-w-[300px] bg-white p-4 border rounded-xl shadow-sm">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{copy.title}</h3>
        <p className="mt-1 text-[11px] leading-snug text-slate-500">{copy.helper}</p>
      </div>

      {requestType === "MANTENIMIENTO" && (
        <>
          <SelectField label="Tipo de novedad" value={category} placeholder="Selecciona el tipo" onChange={setCategory}>
            <SelectItem value="Plomería">Plomería</SelectItem>
            <SelectItem value="Electricidad">Electricidad</SelectItem>
            <SelectItem value="Áreas comunes">Áreas comunes</SelectItem>
            <SelectItem value="Seguridad">Seguridad</SelectItem>
            <SelectItem value="Otro mantenimiento">Otro</SelectItem>
          </SelectField>
          <TextField label="Apartamento, torre o zona" value={location} onChange={setLocation} placeholder="Ej: Apto 502, parqueadero 12, lobby" />
          <UrgencySelect value={urgency} onChange={setUrgency} />
          <LongText label="Describe qué ocurre" value={description} onChange={setDescription} placeholder="Detalle el daño, falla o mantenimiento requerido..." />
        </>
      )}

      {requestType === "DOCUMENTOS" && (
        <>
          <SelectField label="Documento solicitado" value={documentType} placeholder="Selecciona documento" onChange={setDocumentType}>
            <SelectItem value="certificado_residencia">Certificado de residencia</SelectItem>
            <SelectItem value="paz_y_salvo">Paz y salvo</SelectItem>
            <SelectItem value="reglamento_propiedad">Reglamento de propiedad</SelectItem>
            <SelectItem value="informacion_administrativa">Información administrativa</SelectItem>
            <SelectItem value="otro_documento">Otro documento</SelectItem>
          </SelectField>
          <TextField label="Motivo" value={motive} onChange={setMotive} placeholder="Ej: trámite bancario, matrícula, contrato" />
          <TextField label="Destino" value={destination} onChange={setDestination} placeholder="Ej: banco, universidad, empresa" />
          <SelectField label="Canal preferido" value={preferredChannel} placeholder="Selecciona canal" onChange={setPreferredChannel}>
            <SelectItem value="Correo electrónico">Correo electrónico</SelectItem>
            <SelectItem value="Celular">Celular</SelectItem>
            <SelectItem value="Ambos">Ambos</SelectItem>
          </SelectField>
          <LongText label="Observaciones" value={description} onChange={setDescription} placeholder="Agrega detalles adicionales si los tienes..." required={false} />
        </>
      )}

      {requestType === "CONVIVENCIA" && (
        <>
          <SelectField label="Tipo de situación" value={category} placeholder="Selecciona situación" onChange={setCategory}>
            <SelectItem value="Ruido">Ruido</SelectItem>
            <SelectItem value="Mascotas">Mascotas</SelectItem>
            <SelectItem value="Uso de zonas comunes">Uso de zonas comunes</SelectItem>
            <SelectItem value="Parqueadero">Parqueadero</SelectItem>
            <SelectItem value="Otra situación de convivencia">Otra</SelectItem>
          </SelectField>
          <TextField label="Ubicación o referencia" value={location} onChange={setLocation} placeholder="Ej: Torre 2, piso 5, salón comunal" />
          <UrgencySelect value={urgency} onChange={setUrgency} />
          <LongText label="Descripción" value={description} onChange={setDescription} placeholder="Describe la situación con fechas, horarios o contexto..." />
        </>
      )}

      {requestType === "AUTORIZACION" && (
        <>
          <SelectField label="Tipo de autorización" value={category} placeholder="Selecciona autorización" onChange={setCategory}>
            <SelectItem value="Visitante">Visitante</SelectItem>
            <SelectItem value="Proveedor">Proveedor</SelectItem>
            <SelectItem value="Mudanza">Mudanza</SelectItem>
            <SelectItem value="Domicilio especial">Domicilio especial</SelectItem>
            <SelectItem value="Otro ingreso">Otro ingreso</SelectItem>
          </SelectField>
          <TextField label="Persona autorizada" value={authorizedPerson} onChange={setAuthorizedPerson} placeholder="Nombre, empresa o placa si aplica" />
          <TextField label="Fecha" type="date" value={authorizationDate} onChange={setAuthorizationDate} placeholder="" />
          <LongText label="Observaciones" value={description} onChange={setDescription} placeholder="Indica horario, documento, placa u otra instrucción..." />
        </>
      )}

      {requestType === "CONTACTO_ADMIN" && (
        <>
          <TextField label="Motivo" value={motive} onChange={setMotive} placeholder="Ej: duda administrativa, pago, reunión" />
          <LongText label="Mensaje" value={description} onChange={setDescription} placeholder="Escribe tu mensaje para administración..." />
        </>
      )}

      {isComplete && (
        <div className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-[11px] text-slate-600">
          <p className="font-semibold text-slate-800">Resumen para administración</p>
          <pre className="mt-1 whitespace-pre-wrap font-sans leading-snug">{structuredDescription}</pre>
        </div>
      )}

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" className="flex-1 bg-white" onClick={onCancel} disabled={loading}>
          Volver
        </Button>
        <Button type="submit" size="sm" className="flex-1 bg-slate-900" disabled={loading || !isComplete}>
          {loading ? "Enviando..." : copy.submitLabel}
        </Button>
      </div>
    </form>
  );
}

function SelectField({
  label,
  value,
  placeholder,
  onChange,
  children,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-semibold">{label}</Label>
      <Select value={value} onValueChange={(val) => val && onChange(val)}>
        <SelectTrigger className="h-8 text-xs">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: "text" | "date";
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-semibold">{label}</Label>
      <Input
        type={type}
        placeholder={placeholder}
        className="h-8 text-xs"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </div>
  );
}

function LongText({
  label,
  value,
  onChange,
  placeholder,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-semibold">{label}</Label>
      <Textarea
        placeholder={placeholder}
        className="text-xs min-h-[80px]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
    </div>
  );
}

function UrgencySelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <SelectField label="Urgencia" value={value} placeholder="Selecciona urgencia" onChange={onChange}>
      <SelectItem value="Baja">Baja</SelectItem>
      <SelectItem value="Media">Media</SelectItem>
      <SelectItem value="Alta">Alta</SelectItem>
      <SelectItem value="Crítica">Crítica</SelectItem>
    </SelectField>
  );
}
