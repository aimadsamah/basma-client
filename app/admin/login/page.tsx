"use client";

import { useState, FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import IslamicPatternBg from "@/components/IslamicPatternBg";
import { useSitePreferences } from "@/components/SitePreferences";

const API_URL = "/api";
const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useSitePreferences();
  const redirectTo = searchParams.get("from") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Obligatoire pour enregistrer le cookie HttpOnly basma_admin_token
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Email ou mot de passe incorrect.");
        setLoading(false);
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Impossible de contacter le serveur. Réessayez.");
      setLoading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
      {/* En-tête émeraude */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 px-6 py-7 text-center text-white">
        <IslamicPatternBg variant="dark" />
        <div className="relative z-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-xl font-extrabold backdrop-blur-xs">
            B
          </div>
          <h1 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
            {t("Administration Basma")}
          </h1>
          <p className="mt-1 text-xs text-emerald-100">
            {t("Accès réservé à la direction de l'école")}
          </p>
        </div>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-8">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {t(error)}
          </div>
        )}

        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold text-slate-700"
          >
            {t("Adresse email")}
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            placeholder="admin@basma-ecole.dz"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold text-slate-700"
          >
            {t("Mot de passe")}
          </label>
          <div className="relative mt-1.5">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 pr-16 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-700"
            >
              {showPassword ? t("Masquer") : t("Afficher")}
            </button>
          </div>
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60"
          >
            {loading ? t("Connexion en cours...") : t("Se connecter")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default function AdminLoginPage() {
  const { t, isArabic, setLanguage, theme, toggleTheme } =
    useSitePreferences();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12">
      {/* Motifs géométriques islamiques en arrière-plan */}
      <IslamicPatternBg variant="light" />

      {/* Voile dégradé doux */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-50/40 via-slate-50/80 to-slate-50"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setLanguage(isArabic ? "fr" : "ar")}
            aria-label={t("Changer de langue")}
            className="rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            {isArabic ? "FR" : "عربي"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t(
              theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre",
            )}
            className="rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-sm text-slate-700"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
        {/* Lien de retour vers le site */}
        <div className="mb-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-emerald-700"
          >
            <span>←</span>
            <span>{t("Retour au site public")}</span>
          </Link>
        </div>

        {/* Suspense requis autour de useSearchParams() en App Router */}
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 shadow-sm">
              {t("Chargement")}
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
