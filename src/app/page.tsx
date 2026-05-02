import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between bg-white border-b sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">ACtivos</span>
        </div>
        <nav className="space-x-4">
          <Link href="/chat">
            <Button variant="ghost" className="text-slate-600 hover:text-slate-900 font-medium">Portal Residentes</Button>
          </Link>
          <Link href="/admin">
            <Button className="bg-slate-900 hover:bg-slate-800 shadow-sm transition-all rounded-full px-6">Acceso Admin</Button>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-24 md:py-32 max-w-5xl mx-auto flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="inline-flex items-center bg-blue-50 border border-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-2">
          🚀 MVP Versión 1.0 Live
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
          El conserje virtual <br className="hidden md:block"/> para tu <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">edificio inteligente.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-500 max-w-2xl leading-relaxed">
          Centraliza reportes, solicitudes de documentos y consultas administrativas con un chatbot guiado multi-tenant, reduciendo tiempos de gestión y brindando trazabilidad a cada residente.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Link href="/chat">
            <Button size="lg" className="h-14 px-8 text-lg rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 w-full sm:w-auto transition-transform hover:-translate-y-0.5">
              Probar Demo del Chatbot
            </Button>
          </Link>
          <Link href="/admin">
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-2 hover:bg-slate-50 w-full sm:w-auto transition-transform hover:-translate-y-0.5">
              Ver Panel Administrativo
            </Button>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y py-24">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">¿Por qué usar ACtivos?</h2>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl flex items-center justify-center text-2xl font-bold">1</div>
              <h3 className="text-xl font-bold text-slate-800">Interacción Inmediata</h3>
              <p className="text-slate-500 leading-relaxed">Olvídate de la recepción. Los residentes inician solicitudes de daños o documentos 24/7 de forma clasificada e intuitiva.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl flex items-center justify-center text-2xl font-bold">2</div>
              <h3 className="text-xl font-bold text-slate-800">Separación Multi-tenant</h3>
              <p className="text-slate-500 leading-relaxed">Arquitectura SaaS garantizando privacidad de datos. Múltiples edificios y administradores operan en paralelo y 100% aislados.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl flex items-center justify-center text-2xl font-bold">3</div>
              <h3 className="text-xl font-bold text-slate-800">Trazabilidad Total</h3>
              <p className="text-slate-500 leading-relaxed">Maneja tickets desde un dashboard unificado, cambia estados, comparte documentos y envía recados oficiales respaldados en sistema de archivos.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="py-24 max-w-6xl mx-auto px-6">
        <div className="bg-slate-900 rounded-3xl p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-600/20"></div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Listo para agilizar la administración</h2>
            <p className="text-slate-300 max-w-2xl mx-auto mb-10 text-lg">
              Prueba un entorno seed precargado con residentes aleatorios y un administrador simulado para experimentar el flujo a 360 grados de principio a fin.
            </p>
            <Link href="/chat">
              <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 h-12 px-8 rounded-full font-semibold">
                Iniciar Asistente Virtual
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8 text-center text-slate-400 text-sm">
        <p>© 2026 ACtivos Property SaaS MVP. Prototipo Funcional.</p>
      </footer>
    </div>
  );
}
