"use client";

import { useEffect, useState } from "react";
import { useSitePreferences } from "@/components/SitePreferences";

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

interface ProgramForm {
  slug: string;
  title: string;
  category: string;
  ageRange: string;
  description: string;
  schedule: string;
  monthlyFee: string;
  highlights: string;
  isActive: boolean;
}

const EMPTY_FORM: ProgramForm = {
  slug: "",
  title: "",
  category: "",
  ageRange: "",
  description: "",
  schedule: "",
  monthlyFee: "3000",
  highlights: "",
  isActive: true,
};

const PROGRAMS_URL = "/api/programs";

function getErrorMessage(data: unknown, fallback: string): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }
  return fallback;
}

export default function AdminProgrammesPage() {
  const { t } = useSitePreferences();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [form, setForm] = useState<ProgramForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${PROGRAMS_URL}/all`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              await response.json().catch(() => null),
              `HTTP ${response.status}`,
            ),
          );
        }
        return (await response.json()) as Program[];
      })
      .then(setPrograms)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les programmes.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setError(null);
  };

  const startEdit = (program: Program) => {
    setEditingId(program._id);
    setForm({
      slug: program.slug,
      title: program.title,
      category: program.category,
      ageRange: program.ageRange,
      description: program.description,
      schedule: program.schedule,
      monthlyFee: String(program.monthlyFee),
      highlights: program.highlights.join("\n"),
      isActive: program.isActive,
    });
    setFormOpen(true);
    setError(null);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      slug: form.slug.trim().toLowerCase(),
      title: form.title.trim(),
      category: form.category.trim(),
      ageRange: form.ageRange.trim(),
      description: form.description.trim(),
      schedule: form.schedule.trim() || "TBD",
      monthlyFee: Number(form.monthlyFee),
      highlights: form.highlights
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      isActive: form.isActive,
    };

    try {
      const response = await fetch(
        editingId ? `${PROGRAMS_URL}/${editingId}` : PROGRAMS_URL,
        {
          method: editingId ? "PATCH" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            await response.json().catch(() => null),
            "Impossible d'enregistrer le programme.",
          ),
        );
      }

      const saved = (await response.json()) as Program;
      setPrograms((previous) =>
        editingId
          ? previous.map((program) =>
              program._id === editingId ? saved : program,
            )
          : [saved, ...previous],
      );
      setFormOpen(false);
      setNotice(
        editingId
          ? "Le programme a été modifié."
          : "Le programme a été créé.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'enregistrement du programme.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (program: Program) => {
    if (
      !window.confirm(
        `${t("Supprimer ce programme ?")}\n${program.title}`,
      )
    ) {
      return;
    }
    setBusyId(program._id);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`${PROGRAMS_URL}/${program._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            await response.json().catch(() => null),
            "Impossible de supprimer le programme.",
          ),
        );
      }
      setPrograms((previous) =>
        previous.filter((item) => item._id !== program._id),
      );
      setNotice("Le programme a été supprimé.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression du programme.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const fieldClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";
  const labelClass = "block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t("Gestion des programmes")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("Créez, modifiez ou retirez les programmes affichés sur le site.")}
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          {t("+ Nouveau programme")}
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {t(error)}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {t(notice)}
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={(event) => void handleSave(event)}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {t(editingId ? "Modifier le programme" : "Créer un programme")}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              {t("Annuler")}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelClass}>
              {t("Titre")}
              <input
                required
                minLength={2}
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              {t("Identifiant (slug)")}
              <input
                required
                pattern="[a-z0-9-]+"
                title={t("Utilisez des minuscules, chiffres et tirets.")}
                value={form.slug}
                onChange={(event) =>
                  setForm({
                    ...form,
                    slug: event.target.value.toLowerCase().replace(/\s+/g, "-"),
                  })
                }
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              {t("Catégorie")}
              <input
                required
                minLength={2}
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              {t("Tranche d'âge")}
              <input
                required
                minLength={2}
                value={form.ageRange}
                onChange={(event) =>
                  setForm({ ...form, ageRange: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              {t("Horaires")}
              <input
                value={form.schedule}
                onChange={(event) =>
                  setForm({ ...form, schedule: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              {t("Tarif mensuel (DA)")}
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.monthlyFee}
                onChange={(event) =>
                  setForm({ ...form, monthlyFee: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>
              {t("Description")}
              <textarea
                rows={3}
                maxLength={1000}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>
              {t("Points forts (un par ligne)")}
              <textarea
                rows={3}
                value={form.highlights}
                onChange={(event) =>
                  setForm({ ...form, highlights: event.target.value })
                }
                className={fieldClass}
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm({ ...form, isActive: event.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
            />
            {t("Programme actif et visible sur le site")}
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? t("Enregistrement...") : t("Enregistrer")}
          </button>
        </form>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">{t("Chargement...")}</p>
        ) : programs.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            {t("Aucun programme. Créez votre premier programme.")}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {programs.map((program) => (
              <article
                key={program._id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-900">
                      {t(program.title)}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        program.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {t(program.isActive ? "Actif" : "Inactif")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {t(program.category)} · {program.ageRange} ·{" "}
                    {program.monthlyFee.toLocaleString("fr-DZ")} DA / mois
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    /{program.slug}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(program)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t("Modifier")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(program)}
                    disabled={busyId === program._id}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    {busyId === program._id ? t("Suppression...") : t("Supprimer")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
