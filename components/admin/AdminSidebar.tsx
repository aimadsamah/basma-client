"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSitePreferences } from "@/components/SitePreferences";

const API_URL = "/api";

interface ApiInscriptionSummary {
  status?: string;
}

const AdminSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isArabic, setLanguage, theme, toggleTheme, t } =
    useSitePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPendingCount = async () => {
      try {
        const res = await fetch(`${API_URL}/inscriptions`, {
          signal: controller.signal,
          credentials: "include",
        });
        if (!res.ok) return;

        const data = (await res.json()) as ApiInscriptionSummary[];
        const count = data.filter((item) => item.status === "pending").length;
        setPendingCount(count);
      } catch {
        // Ignore les erreurs d'abort ou de session lors du badge
      }
    };

    void fetchPendingCount();
    return () => controller.abort();
  }, [pathname]);

  const navItems = [
    {
      name: t("Tableau de bord"),
      href: "/admin",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          />
        </svg>
      ),
    },
    {
      name: t("Pré-inscriptions"),
      href: "/admin/inscriptions",
      badge:
        pendingCount !== null && pendingCount > 0
          ? String(pendingCount)
          : undefined,
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },
    {
      name: t("Élèves inscrits"),
      href: "/admin/eleves",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      ),
    },
    {
      name: t("Programmes"),
      href: "/admin/programmes",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253"
          />
        </svg>
      ),
    },
    {
      name: t("Photos des activités"),
      href: "/admin/activites",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 7a2 2 0 012-2h3l2 2h9a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm4 10l3-3 2 2 3-4 3 5H7z"
          />
        </svg>
      ),
    },
    {
      name: t("Messages"),
      href: "/admin/messages",
      icon: (
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
  ];

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      router.push("/admin/login");
      router.refresh();
    } catch {
      router.push("/admin/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-300">
      <div>
        {/* Logo Admin */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 font-bold text-white shadow-sm">
              B
            </div>
            <div>
              <p className="text-base font-extrabold tracking-tight text-white">
                {t("Basma")}<span className="text-emerald-400">.</span>
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                {t("Administration")}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label={t("Fermer le menu")}
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-5 space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? "text-white" : "text-slate-400"}>
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Pied de Sidebar : Retour site public + Déconnexion */}
      <div className="space-y-2 border-t border-slate-800 p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLanguage(isArabic ? "fr" : "ar")}
            aria-label={t("Changer de langue")}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-white"
          >
            {isArabic ? "FR" : "عربي"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t(
              theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre",
            )}
            className="rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-sm text-slate-200 transition hover:border-emerald-500 hover:text-white"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500 hover:text-white"
        >
          <span>← {t("Voir le site public")}</span>
        </Link>

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-2.5 text-xs font-semibold text-red-300 transition hover:border-red-700 hover:bg-red-900/50 hover:text-white disabled:opacity-60"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span>
            {isLoggingOut ? t("Déconnexion...") : t("Se déconnecter")}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Barre supérieure Mobile */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
            B
          </div>
          <span className="text-base font-bold text-slate-900">
            {t("Administration Basma")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(isArabic ? "fr" : "ar")}
            aria-label={t("Changer de langue")}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            {isArabic ? "FR" : "عربي"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t(
              theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre",
            )}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            {t("Menu ☰")}
          </button>
        </div>
      </div>

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-xs">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Sidebar fixe Desktop */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:z-40 lg:block lg:w-64 ${
          isArabic ? "lg:right-0" : "lg:left-0"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default AdminSidebar;
