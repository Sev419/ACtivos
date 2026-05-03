import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";
import { ResidentCreateForm } from "@/components/admin/ResidentCreateForm";
import { Button } from "@/components/ui/button";

export default function NewResidentPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-3 border-b pb-4">
        <Link href="/admin/residents">
          <Button variant="ghost" size="icon" className="hover:bg-slate-200">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <UserPlus className="w-7 h-7 text-slate-400" />
            Crear residente
          </h1>
          <p className="text-slate-500 mt-1">Registra un usuario dentro del edificio de tu sesion administrativa.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <ResidentCreateForm />
      </div>
    </div>
  );
}
