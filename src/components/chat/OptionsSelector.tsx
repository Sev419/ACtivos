import { Button } from "@/components/ui/button";

export type ChatOption = 
  | "CERTIFICADO_RESIDENCIA" 
  | "PAZ_Y_SALVO" 
  | "REGLAMENTO_PROPIEDAD" 
  | "REPORTE_DANO" 
  | "INFORMACION_ADMINISTRACION" 
  | "CONTACTAR_ADMINISTRADOR"
  | "CONSULTAR_ESTADO";

interface OptionsSelectorProps {
  onSelect: (option: ChatOption, label: string) => void;
}

export function OptionsSelector({ onSelect }: OptionsSelectorProps) {
  const options: { id: ChatOption; label: string; icon: string }[] = [
    { id: "REPORTE_DANO", label: "Reportar novedad o daño", icon: "🛠️" },
    { id: "CERTIFICADO_RESIDENCIA", label: "Solicitar documento (Certificado/Paz y Salvo)", icon: "📄" },
    { id: "CONSULTAR_ESTADO", label: "Consultar estado de solicitud", icon: "🔍" },
    { id: "CONTACTAR_ADMINISTRADOR", label: "Contactar al administrador", icon: "📞" },
  ];

  return (
    <div className="grid grid-cols-1 gap-2 mt-4 ml-11 w-full max-w-[280px]">
      {options.map((opt) => (
        <Button
          key={opt.id}
          variant="outline"
          className="justify-start text-xs h-auto py-2 px-3 shadow-sm bg-white hover:bg-slate-50 transition-colors"
          onClick={() => onSelect(opt.id, opt.label)}
        >
          <span className="mr-2 text-base">{opt.icon}</span>
          <span className="whitespace-normal text-left">{opt.label}</span>
        </Button>
      ))}
    </div>
  );
}
