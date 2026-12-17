"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSitePreferences } from "@/components/SitePreferences";
import { sortProgramsByPriority } from "@/lib/programOrder";

interface Program {
  _id: string;
  slug: string;
  title: string;
  category: string;
  ageRange: string;
  description: string;
  schedule: string;
  monthlyFee: number;
  highlights: string[];
  isActive: boolean;
}

export default function ProgrammesPage() {
  const { t, language } = useSitePreferences();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPrograms = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/programs", { signal });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as Program[];
      setPrograms(sortProgramsByPriority(data));
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError("Impossible de charger les programmes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadPrograms(controller.signal);

    return () => controller.abort();
  }, [loadPrograms]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <span className="mt-4 inline-block rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t("Catalogue des formations")}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {t("Nos Programmes Éducatifs")}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          {t(
            "Des parcours structurés et adaptés à chaque âge pour accompagner la réussite scolaire et l'épanouissement de chaque élève.",
          )}
        </p>
      </header>

      {loading ? (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-medium text-red-700">{t(error)}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              void loadPrograms();
            }}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {t("Réessayer")}
          </button>
        </div>
      ) : programs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
          {t("Aucun programme disponible pour le moment.")}
        </div>
      ) : (
        <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => (
            <article
              key={program._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {t(program.category)}
                  </span>
                  <span className="text-sm font-bold text-emerald-700">
                    {program.monthlyFee.toLocaleString(
                      language === "ar" ? "ar-DZ" : "fr-DZ",
                    )}{" "}
                    DA / {t("mois")}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  {t(program.title)}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {t(program.description || "Aucune description disponible.")}
                </p>

                {program.highlights.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700">
                    {program.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-0.5 text-emerald-600">✓</span>
                        <span>{t(item)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="mb-4 space-y-1.5 text-xs text-slate-500">
                  <div className="flex justify-between">
                    <span>{t("Public :")}</span>
                    <span className="font-medium text-slate-800">
                      {program.ageRange}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("Horaires :")}</span>
                    <span className="font-medium text-slate-800">
                      {program.schedule}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/inscription?program=${program.slug}`}
                  className="block w-full rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  {t("S'inscrire à ce programme")}
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center sm:p-10">
        <h2 className="text-xl font-bold text-slate-900">
          {t("Besoin de conseils pour choisir un programme ?")}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
          {t(
            "Notre équipe pédagogique vous oriente vers le groupe et le créneau les plus adaptés au niveau de votre enfant.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/inscription"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {t("Pré-inscription en ligne")}
          </Link>
          <Link
            href="/contact"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            {t("Nous contacter")}
          </Link>
        </div>
      </section>
    </main>
  );
}
