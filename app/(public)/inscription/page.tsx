"use client";

import { useState, useEffect, FormEvent, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import IslamicPatternBg from "@/components/IslamicPatternBg";
import { useSitePreferences } from "@/components/SitePreferences";

interface Program {
  _id: string;
  slug: string;
  title: string;
}

interface FormData {
  fullName: string;
  gender: "male" | "female" | "";
  age: string;
  phone: string;
  program: string; // Contiendra le slug (ou l'_id selon ton backend)
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function InscriptionForm() {
  const { t } = useSitePreferences();
  const searchParams = useSearchParams();
  const programFromUrl = searchParams.get("program") ?? "";

  // 1. États pour la liste des programmes (GET)
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);

  // 2. États pour le formulaire et l'envoi (POST)
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    gender: "",
    age: "",
    phone: "",
    program: programFromUrl, // Pré-rempli si présent dans l'URL
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  // Charger les programmes depuis l'API au démarrage
  useEffect(() => {
    const controller = new AbortController();

    async function fetchPrograms() {
      try {
        const res = await fetch(`${API_URL}/api/programs`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Erreur de chargement");
        const data = (await res.json()) as Program[];
        setPrograms(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Impossible de charger la liste des programmes.");
      } finally {
        setLoadingPrograms(false);
      }
    }

    void fetchPrograms();
    return () => controller.abort();
  }, []);

  // Mettre à jour le programme si l'URL change
  useEffect(() => {
    if (programFromUrl) {
      setFormData((prev) => ({ ...prev, program: programFromUrl }));
    }
  }, [programFromUrl]);

  // Envoyer le formulaire (POST)
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !formData.fullName.trim() ||
      !formData.gender ||
      !formData.age ||
      !formData.phone.trim() ||
      !formData.program
    ) {
      setError(t("Veuillez remplir tous les champs obligatoires."));
      return;
    }

    setIsSubmitting(true);

    const selectedProgram = programs.find((p) => p.slug === formData.program);

    try {
      const res = await fetch(`${API_URL}/api/inscriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          gender: formData.gender,
          age: Number(formData.age),
          phone: formData.phone.trim(),
          program: formData.program,
          programLabel: selectedProgram?.title ?? formData.program,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(
          errData?.error || "Erreur lors de l'envoi du formulaire.",
        );
      }

      setIsSubmitted(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de joindre le serveur. Vérifiez votre connexion.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      gender: "",
      age: "",
      phone: "",
      program: "",
    });
    setIsSubmitted(false);
    setError("");
  };

  return (
    <div className="p-6 sm:p-8">
      {isSubmitted ? (
        <div className="py-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <svg
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {t("Demande d'inscription enregistrée")}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            {t("Merci ! Nous avons bien reçu la demande pour")}{" "}
            <span className="font-semibold text-slate-900">
              {formData.fullName}
            </span>
            . {t("Nous vous appellerons très prochainement au")}{" "}
            <span className="font-semibold text-emerald-700">
              {formData.phone}
            </span>
            .
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              {t("Inscrire un autre élève")}
            </button>
            <Link
              href="/"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:text-sm"
            >
              {t("Retour à l'accueil")}
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm">
              {t(error)}
            </div>
          )}

          {/* 1. Nom et prénom de l'élève */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-xs font-semibold text-slate-700 sm:text-sm"
            >
              {t("Nom et prénom de l'élève")}{" "}
              <span className="text-emerald-600">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              required
              placeholder={t("Ex : Yasmine Benali")}
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          {/* 2. Sexe & 3. Âge */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold text-slate-700 sm:text-sm">
                {t("Sexe")} <span className="text-emerald-600">*</span>
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, gender: "male" })}
                  className={`flex items-center justify-center rounded-xl border px-3 py-3 text-sm font-medium transition ${
                    formData.gender === "male"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-600/20"
                      : "border-slate-300 bg-slate-50/50 text-slate-700 hover:bg-white"
                  }`}
                >
                  {t("Garçon")}
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, gender: "female" })}
                  className={`flex items-center justify-center rounded-xl border px-3 py-3 text-sm font-medium transition ${
                    formData.gender === "female"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-600/20"
                      : "border-slate-300 bg-slate-50/50 text-slate-700 hover:bg-white"
                  }`}
                >
                  {t("Fille")}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="age"
                className="block text-xs font-semibold text-slate-700 sm:text-sm"
              >
                {t("Âge de l'élève (ans)")}{" "}
                <span className="text-emerald-600">*</span>
              </label>
              <input
                id="age"
                type="number"
                min={4}
                max={25}
                required
                placeholder={t("Ex : 7")}
                value={formData.age}
                onChange={(e) =>
                  setFormData({ ...formData, age: e.target.value })
                }
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          {/* 4. Numéro de téléphone */}
          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold text-slate-700 sm:text-sm"
            >
              {t("Numéro de téléphone (élève ou parent)")}{" "}
              <span className="text-emerald-600">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              required
              placeholder={t("Ex : 05 50 12 34 56")}
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          {/* 5. Programme choisi (dynamique depuis la DB) */}
          <div>
            <label
              htmlFor="program"
              className="block text-xs font-semibold text-slate-700 sm:text-sm"
            >
              {t("Programme choisi")}{" "}
              <span className="text-emerald-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <select
                id="program"
                required
                disabled={loadingPrograms}
                value={formData.program}
                onChange={(e) =>
                  setFormData({ ...formData, program: e.target.value })
                }
                className="block w-full appearance-none rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-900 transition focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60"
              >
                <option value="" disabled>
                  {loadingPrograms
                    ? t("Chargement des programmes...")
                    : t("Sélectionnez un programme...")}
                </option>
                {programs.map((prog) => (
                  <option key={prog._id} value={prog.slug}>
                    {t(prog.title)}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500">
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
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Bouton de soumission */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || loadingPrograms}
              className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {isSubmitting
                ? t("Envoi en cours...")
                : t("Envoyer la demande d'inscription")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function InscriptionPage() {
  const { t } = useSitePreferences();
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 pt-24 pb-16 sm:pt-32 sm:pb-24">
      <IslamicPatternBg variant="light" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-50/40 via-slate-50/80 to-slate-50"
      />

      <div className="relative z-10 mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-emerald-700 sm:text-sm"
          >
            <span>←</span>
            <span>{t("Retour à l'accueil")}</span>
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
          <div className="relative overflow-hidden bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 px-6 py-7 text-white sm:px-8 sm:py-9">
            <IslamicPatternBg variant="dark" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-xs">
                {t("Pré-inscription • Basma")}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t("Inscrire un élève")}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-100 sm:text-sm">
                {t("Remplissez ce formulaire rapide. Notre équipe vous contactera pour confirmer les horaires et finaliser l'inscription.")}
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="p-8 text-center text-sm text-slate-500">
                {t("Chargement du formulaire...")}
              </div>
            }
          >
            <InscriptionForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
