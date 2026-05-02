"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LockIcon, UserIcon } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const normalizedEmail = email.trim();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("email") || params.has("password")) {
      router.replace("/login");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const formEmail = String(formData.get("email") || normalizedEmail).trim();
    const formPassword = String(formData.get("password") || password);

    if (!formEmail || !formPassword) {
      setError("Ingresa correo y contraseña para continuar.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email: formEmail,
      password: formPassword,
      redirect: false,
    });

    if (res?.error) {
      setError("Las credenciales proporcionadas son incorrectas.");
    } else {
      router.push("/admin");
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
      <div className="max-w-md w-full space-y-8 bg-white p-10 py-12 rounded-3xl shadow-xl border border-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl mx-auto flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-3xl">A</span>
          </div>
          <h2 className="mt-6 text-2xl font-extrabold text-slate-900">
            Módulo Administrativo
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Inicia sesión para gestionar el entorno de tu edificio.
          </p>
        </div>
        
        <form className="mt-8 space-y-6" method="post" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 text-center">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div className="space-y-1 relative">
              <Label htmlFor="email" className="text-slate-700">Correo Electrónico</Label>
              <div className="relative">
                 <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                 <Input
                   id="email"
                   name="email"
                   type="email"
                   required
                   className="pl-10 h-12"
                   placeholder="admin@alfa.com"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   onInput={(e) => setEmail(e.currentTarget.value)}
                 />
              </div>
            </div>
            <div className="space-y-1 relative">
              <Label htmlFor="password" className="text-slate-700">Contraseña</Label>
              <div className="relative">
                 <LockIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                 <Input
                   id="password"
                   name="password"
                   type="password"
                   required
                   className="pl-10 h-12"
                   placeholder="••••••••"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   onInput={(e) => setPassword(e.currentTarget.value)}
                 />
              </div>
            </div>
          </div>

          <div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-md font-medium rounded-xl bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-900/20"
            >
              {loading ? "Ingresando..." : "Ingresar Plataforma"}
            </Button>
          </div>
        </form>
      </div>

      <p className="mt-8 text-center text-sm text-slate-500 max-w-sm">
        Si eres un residente, ingresa a través del <Link href="/chat" className="text-blue-600 font-semibold hover:underline">Asistente Virtual Habitacional</Link>.
      </p>
    </div>
  );
}
