import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar fixe sur desktop + menu mobile */}
      <AdminSidebar />

      {/* Zone de contenu principale décalée de la largeur de la sidebar (w-64) sur lg */}
      <div className="lg:pl-64">
        {/* Barre supérieure discrète sur desktop */}
        <header className="hidden border-b border-slate-200/80 bg-white/80 px-8 py-4 backdrop-blur-xs lg:flex lg:items-center lg:justify-between">
          <p className="text-xs font-medium text-slate-500">
            Espace de gestion •{" "}
            <span className="font-semibold text-slate-800">
              École Privée Basma
            </span>
          </p>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Administrateur
            </span>
          </div>
        </header>

        {/* Contenu de la page admin */}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
