import { getCurrentAdmin } from "@/lib/current-admin";
import Link from "next/link";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { AdminRequestAlerts } from "@/components/admin/AdminRequestAlerts";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let admin;
  try {
    admin = await getCurrentAdmin();
  } catch {
    return <div className="p-8 text-xl text-red-500">Error: No admin session initialized. Seed the DB.</div>;
  }

  const buildingName = admin.building?.nombre || "Edificio";
  
  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col p-4 shadow-xl">
        <div className="mb-8">
          <h2 className="text-white text-lg font-bold">Panel Admin</h2>
          <p className="text-xs text-slate-400 mt-1">{buildingName}</p>
        </div>
        <nav className="flex-1 space-y-2">
          <Link href="/admin" className="block px-3 py-2 rounded-md hover:bg-slate-800 transition">
            Dashboard
          </Link>
          <Link href="/admin/requests" className="block px-3 py-2 rounded-md hover:bg-slate-800 transition">
            Solicitudes
          </Link>
          <Link href="/admin/residents" className="block px-3 py-2 rounded-md hover:bg-slate-800 transition">
            Residentes
          </Link>
        </nav>
        <div className="mt-auto border-t border-slate-700 pt-4">
          <p className="text-sm text-white font-medium">{admin.nombre}</p>
          <p className="text-xs text-slate-400">{admin.email}</p>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <AdminRequestAlerts />
          {children}
        </div>
      </main>
    </div>
  );
}
