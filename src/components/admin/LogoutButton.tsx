"use client";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <button 
      onClick={() => signOut({ callbackUrl: "/login" })} 
      className="text-red-400 hover:text-red-300 font-medium transition flex items-center gap-2 text-sm mt-3 w-full justify-start px-3 py-2 rounded-md hover:bg-slate-800"
    >
      <LogOut className="w-4 h-4" /> Cerrar sesión
    </button>
  );
}
