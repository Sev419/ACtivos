import { Button } from "@/components/ui/button";

export type ChatOption =
  | "MANTENIMIENTO"
  | "DOCUMENTOS"
  | "CONVIVENCIA"
  | "AUTORIZACION"
  | "CONTACTO_ADMIN"
  | "CONSULTAR_ESTADO";

interface OptionsSelectorProps {
  onSelect: (option: ChatOption, label: string) => void;
}

export function OptionsSelector({ onSelect }: OptionsSelectorProps) {
  const options: { id: ChatOption; label: string; helper: string; icon: string }[] = [
    {
      id: "MANTENIMIENTO",
      label: "Reportar daño o mantenimiento",
      helper: "Daños, fallas, reparaciones o zonas comunes.",
      icon: "Herramienta",
    },
    {
      id: "DOCUMENTOS",
      label: "Solicitar documentos",
      helper: "Certificados, paz y salvo o información administrativa.",
      icon: "Documento",
    },
    {
      id: "CONVIVENCIA",
      label: "Solicitud de convivencia",
      helper: "Ruido, mascotas, uso de espacios o situaciones vecinales.",
      icon: "Convivencia",
    },
    {
      id: "AUTORIZACION",
      label: "Autorización o ingreso",
      helper: "Visitantes, proveedores, mudanzas o accesos temporales.",
      icon: "Ingreso",
    },
    {
      id: "CONTACTO_ADMIN",
      label: "Contactar administración",
      helper: "Mensaje directo para el equipo administrativo.",
      icon: "Contacto",
    },
    {
      id: "CONSULTAR_ESTADO",
      label: "Consultar mis solicitudes",
      helper: "Historial y estado de tus tickets.",
      icon: "Historial",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2 mt-4 ml-11 w-full max-w-[300px]">
      {options.map((opt) => (
        <Button
          key={opt.id}
          variant="outline"
          className="justify-start text-xs h-auto py-2 px-3 shadow-sm bg-white hover:bg-slate-50 transition-colors"
          onClick={() => onSelect(opt.id, opt.label)}
        >
          <span className="mr-2 text-[10px] font-semibold uppercase text-slate-400 min-w-16 text-left">
            {opt.icon}
          </span>
          <span className="whitespace-normal text-left">
            <span className="block font-semibold text-slate-800">{opt.label}</span>
            <span className="block text-[11px] text-slate-500 leading-snug">{opt.helper}</span>
          </span>
        </Button>
      ))}
    </div>
  );
}
