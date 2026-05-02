import { ChatBot } from "@/components/chat/ChatBot";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import { ArrowLeft, ShieldCheck, Zap, HeadphonesIcon } from "lucide-react";
import Link from "next/link";

export default async function ChatPage() {
  const initialBuildings = await prisma.building.findMany({
    where: { estado: "activo" },
    select: {
      id: true,
      nombre: true,
    },
    orderBy: {
      nombre: "asc",
    },
  });

  return (
    <div className="min-h-screen bg-slate-100 font-sans flex flex-col md:flex-row">
      <div className="w-full md:w-1/3 xl:w-1/4 bg-slate-900 border-r border-slate-800 p-8 flex flex-col text-slate-300">
        <Link href="/">
          <Button variant="ghost" className="text-slate-400 hover:text-white px-0 hover:bg-transparent mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" /> Volver al Inicio
          </Button>
        </Link>
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Portal de Residentes</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Bienvenido al centro de servicios automatizado. Gestiona tus reportes, descargas y consultas de manera rápida y segura.
          </p>
        </div>

        <div className="space-y-6 flex-1">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1 text-sm">Respuesta Inmediata</h3>
              <p className="text-xs text-slate-400">Automatizamos la creación de tu caso en menos de 1 minuto.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1 text-sm">Validación Privada</h3>
              <p className="text-xs text-slate-400">Tus datos nunca se cruzan. Filtramos tu búsqueda únicamente para tu edificio.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
              <HeadphonesIcon className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1 text-sm">Soporte Continuo</h3>
              <p className="text-xs text-slate-400">Consulta el estado interactivo 24/7 y revisa la respuesta de tus administradores.</p>
            </div>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 text-center mt-6">Sistema protegido por ACtivos Pro.</p>
      </div>

      <div className="flex-1 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-50 relative">
        <div className="flex-1 p-0 md:p-6 lg:p-12 flex justify-center items-center">
          <div className="w-full max-w-xl h-[90vh] md:h-full bg-white md:rounded-2xl shadow-xl overflow-hidden border border-slate-200/60 ring-1 ring-slate-900/5 flex flex-col relative z-10 animate-in slide-in-from-bottom-8 duration-700">
            <ChatBot initialBuildings={initialBuildings} />
          </div>
        </div>
      </div>
    </div>
  );
}
