"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { MessageBubble } from "./MessageBubble";
import { BuildingSelector } from "./BuildingSelector";
import { ResidentValidationForm } from "./ResidentValidationForm";
import { OptionsSelector, ChatOption } from "./OptionsSelector";
import { RequestForm } from "./RequestForm";
import { UserRequestsList } from "./UserRequestsList";
import { getActiveBuildings } from "@/actions/buildings";
import { createRequestFromChat, getUserRequests } from "@/actions/requests";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { BotMessageSquare, RefreshCw } from "lucide-react";

type ChatStep = "BUILDING" | "VALIDATION" | "MENU" | "FORM" | "REQUESTS_LIST" | "END";
type RequestFlow = Exclude<ChatOption, "CONSULTAR_ESTADO">;

type ChatMessage = {
  id: string;
  sender: "bot" | "user";
  text: string;
  component?: React.ReactNode;
};

type BuildingOption = {
  id: string;
  nombre: string;
};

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

type UserRequestSummary = {
  id: string;
  tipo_solicitud: string;
  estado: string;
  prioridad: string;
  created_at: Date;
  respuesta_admin?: string | null;
};

type ChatBotProps = {
  initialBuildings?: BuildingOption[];
};

const requestGuidance = [
  "Documentos: certificados, paz y salvo, reglamentos e información administrativa.",
  "Mantenimiento: daños, reparaciones, fallas o zonas comunes.",
  "Convivencia: situaciones vecinales, ruido, mascotas o uso de espacios.",
  "Autorizaciones: visitantes, proveedores, mudanzas o ingresos temporales.",
];

const flowIntro: Record<RequestFlow, string> = {
  MANTENIMIENTO: "Vamos a crear un reporte de daño o mantenimiento con ubicación, urgencia y detalle técnico.",
  DOCUMENTOS: "Vamos a solicitar un documento. Elige el documento, motivo, destino y canal preferido.",
  CONVIVENCIA: "Vamos a registrar una solicitud de convivencia con contexto suficiente para administración.",
  AUTORIZACION: "Vamos a registrar una autorización o ingreso temporal con la información necesaria.",
  CONTACTO_ADMIN: "Vamos a enviar un mensaje claro a administración.",
};

const createInitialMessages = (): ChatMessage[] => [
  {
    id: Math.random().toString(),
    sender: "bot",
    text: "Hola. Soy tu asistente virtual habitacional.",
  },
  {
    id: Math.random().toString(),
    sender: "bot",
    text: "Para personalizar nuestra atención, indícame a qué edificio perteneces.",
  },
];

function isRequestFlow(option: ChatOption): option is RequestFlow {
  return option !== "CONSULTAR_ESTADO";
}

export function ChatBot({ initialBuildings = [] }: ChatBotProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => createInitialMessages());
  const [step, setStep] = useState<ChatStep>("BUILDING");
  const [buildings, setBuildings] = useState<BuildingOption[]>(initialBuildings);
  const [buildingsLoading, setBuildingsLoading] = useState(initialBuildings.length === 0);
  const [buildingsError, setBuildingsError] = useState<string | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingOption | null>(null);
  const [user, setUser] = useState<ResidentSession | null>(null);
  const [selectedRequestType, setSelectedRequestType] = useState<RequestFlow | null>(null);
  const [loadingAction, setLoadingAction] = useState(false);
  const [myRequests, setMyRequests] = useState<UserRequestSummary[]>([]);

  const addBotMessage = useCallback((text: string, component?: React.ReactNode) => {
    setMessages((prev) => [
      ...prev,
      { id: Math.random().toString(), sender: "bot", text, component },
    ]);
  }, []);

  const addUserMessage = useCallback((text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: Math.random().toString(), sender: "user", text },
    ]);
  }, []);

  const loadBuildings = useCallback(async () => {
    setBuildingsLoading(true);
    setBuildingsError(null);

    try {
      const res = await getActiveBuildings();
      if (res.success && res.data) {
        setBuildings(res.data);
      } else {
        setBuildings([]);
        setBuildingsError(res.error || "No pudimos cargar los edificios activos. Intenta de nuevo.");
      }
    } catch {
      setBuildings([]);
      setBuildingsError("No pudimos cargar los edificios activos. Intenta de nuevo.");
    } finally {
      setBuildingsLoading(false);
    }
  }, []);

  const initChat = useCallback(async () => {
    setMessages(createInitialMessages());
    setStep("BUILDING");
    setUser(null);
    setSelectedBuilding(null);
    setSelectedRequestType(null);
    setLoadingAction(false);
    setMyRequests([]);
    await loadBuildings();
  }, [loadBuildings]);

  useEffect(() => {
    if (initialBuildings.length > 0) return;

    void Promise.resolve().then(loadBuildings);
  }, [initialBuildings.length, loadBuildings]);

  useEffect(() => {
    if (!buildingsLoading || step !== "BUILDING") return;

    const timeoutId = window.setTimeout(() => {
      setBuildingsLoading(false);
      setBuildingsError("La carga de edificios está tardando más de lo esperado. Intenta de nuevo.");
    }, 8000);

    return () => window.clearTimeout(timeoutId);
  }, [buildingsLoading, step]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, step, myRequests]);

  const handleBuildingSelect = (id: string, nombre: string) => {
    addUserMessage(`Seleccioné: ${nombre}`);
    setSelectedBuilding({ id, nombre });
    setStep("VALIDATION");
    addBotMessage(`Perfecto. Para acceder al sistema privado de ${nombre}, ayúdame con tu identificación autorizada.`);
  };

  const handleValidationSuccess = (userData: ResidentSession) => {
    setUser(userData);
    setStep("MENU");
    addBotMessage(`Identidad verificada. Bienvenido de vuelta, ${userData.nombre}.`);
    if (userData.must_change_password) {
      addBotMessage("Tu contraseña es temporal. Próximamente deberás actualizarla desde tu perfil.");
    }
    addBotMessage("Elige el tipo de gestión que necesitas. Cada opción abrirá un flujo específico.");
  };

  const handleValidationError = (error: string) => {
    addBotMessage(`Hubo un detalle: ${error}`);
  };

  const handleMenuSelect = async (optionId: ChatOption, label: string) => {
    addUserMessage(label);

    if (optionId === "CONSULTAR_ESTADO") {
      if (!user || !selectedBuilding) return;

      setSelectedRequestType(null);
      setStep("REQUESTS_LIST");
      setLoadingAction(true);
      addBotMessage("Buscando en tu historial protegido...");

      const res = await getUserRequests({
        userId: user.id,
        buildingId: selectedBuilding.id,
        tenantId: user.tenant_id,
      });

      if (res.success && res.data) {
        setMyRequests(res.data);
        addBotMessage("Listo. Aquí está el listado oficial de tus procesos actuales y pasados:");
      } else {
        addBotMessage("Lo lamento, no pudimos recuperar tu historial en este momento.");
        setStep("MENU");
      }
      setLoadingAction(false);
      return;
    }

    if (isRequestFlow(optionId)) {
      setSelectedRequestType(optionId);
      setStep("FORM");
      addBotMessage(flowIntro[optionId]);
    }
  };

  const handleFormSubmit = async (description: string, category: string) => {
    if (!user || !selectedBuilding || !selectedRequestType) return;
    setLoadingAction(true);
    addUserMessage(`Enviando: ${category}`);

    const res = await createRequestFromChat({
      tenantId: user.tenant_id,
      buildingId: selectedBuilding.id,
      userId: user.id,
      requestType: selectedRequestType,
      description,
    });

    if (res.success && res.data) {
      setStep("END");
      addBotMessage(`Radicado con éxito. Tu ticket es el #${res.data.id.slice(0, 8)}.`);
      addBotMessage("El administrador fue notificado en el sistema. Puedes consultar el progreso desde Consultar mis solicitudes.");
    } else {
      addBotMessage(`Lo sentimos, tuvimos un problema al registrar la solicitud: ${res.error}`);
      setStep("MENU");
    }
    setLoadingAction(false);
  };

  const returnToMenu = () => {
    setSelectedRequestType(null);
    setStep("MENU");
    addBotMessage("Volvimos al menú principal. Elige la gestión que necesitas.");
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/30 relative">
      <div className="px-6 py-4 border-b bg-white/80 backdrop-blur-md z-10 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <BotMessageSquare className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 leading-tight">Asistente Conserje</h2>
            <div className="flex items-center text-xs text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              En línea
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={initChat} title="Reiniciar chat" className="text-slate-400 hover:text-slate-900">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4 md:p-6">
        <div className="flex flex-col space-y-4 pb-4">
          {messages.map((msg, idx) => (
            <React.Fragment key={msg.id}>
              <MessageBubble message={msg.text} sender={msg.sender} />
              {msg.component && idx === messages.length - 1 && msg.component}
            </React.Fragment>
          ))}

          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {step === "BUILDING" && (
              <BuildingSelector
                buildings={buildings}
                loading={buildingsLoading}
                error={buildingsError}
                onRetry={loadBuildings}
                onSelect={handleBuildingSelect}
              />
            )}

            {step === "VALIDATION" && selectedBuilding && (
              <ResidentValidationForm buildingId={selectedBuilding.id} onSuccess={handleValidationSuccess} onError={handleValidationError} />
            )}

            {step === "MENU" && user && (
              <div className="flex flex-col">
                <div className="mt-4 ml-11 w-full max-w-[300px] rounded-xl border bg-white p-3 text-xs text-slate-600 shadow-sm">
                  <p className="mb-2 font-semibold text-slate-800">¿Qué puedes solicitar?</p>
                  <div className="grid grid-cols-1 gap-1">
                    {requestGuidance.map((item) => (
                      <span key={item}>- {item}</span>
                    ))}
                  </div>
                </div>
                <OptionsSelector onSelect={handleMenuSelect} />
              </div>
            )}

            {step === "FORM" && selectedRequestType && (
              <RequestForm requestType={selectedRequestType} onSubmit={handleFormSubmit} onCancel={returnToMenu} loading={loadingAction} />
            )}

            {step === "REQUESTS_LIST" && !loadingAction && (
              <div className="flex flex-col mt-2">
                {user && <UserRequestsList requests={myRequests} userId={user.id} />}
                <Button variant="outline" size="sm" onClick={() => setStep("MENU")} className="mt-4 ml-11 self-start shadow-sm bg-white rounded-xl">
                  Volver al menú
                </Button>
              </div>
            )}

            {step === "END" && (
              <div className="flex flex-col mt-4 ml-11 space-y-2 max-w-[280px]">
                <Button onClick={() => setStep("MENU")} variant="outline" className="bg-white shadow-sm rounded-xl">Crear otra solicitud</Button>
                <Button onClick={() => handleMenuSelect("CONSULTAR_ESTADO", "Consultar mis solicitudes")} variant="default" className="bg-slate-900 shadow-sm rounded-xl">Revisar mis solicitudes</Button>
              </div>
            )}
            <div ref={scrollRef} className="h-1 shrink-0" />
          </div>
        </div>
      </ScrollArea>
      <div className="bg-white p-3 text-center text-[10px] text-slate-400 border-t">
        Protegido con encriptación End-to-End
      </div>
    </div>
  );
}
