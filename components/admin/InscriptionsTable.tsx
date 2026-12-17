"use client";

import { useState } from "react";
import { InscriptionRequest, InscriptionStatus } from "@/types/admin";
import { useSitePreferences } from "@/components/SitePreferences";

interface InscriptionsTableProps {
  requests: InscriptionRequest[];
  onStatusChange: (id: string, newStatus: InscriptionStatus) => void;
}

const statusConfig: Record<
  InscriptionStatus,
  { label: string; classes: string }
> = {
  en_attente: {
    label: "En attente",
    classes: "border-amber-200 bg-amber-50 text-amber-800",
  },
  contacte: {
    label: "Contacté",
    classes: "border-sky-200 bg-sky-50 text-sky-800",
  },
  valide: {
    label: "Validé",
    classes: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  annule: {
    label: "Annulé",
    classes: "border-rose-200 bg-rose-50 text-rose-800",
  },
};

const fallbackStatus = {
  label: "Inconnu",
  classes: "border-slate-200 bg-slate-100 text-slate-600",
};

export default function InscriptionsTable({
  requests,
  onStatusChange,
}: InscriptionsTableProps) {
  const { t } = useSitePreferences();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = requests.filter((req) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      req.fullName.toLowerCase().includes(q) ||
      req.phone.includes(q) ||
      req.programLabel.toLowerCase().includes(q);

    const matchesStatus = statusFilter === "all" || req.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Filtres */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder={t("Rechercher un élève, téléphone ou programme...")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-slate-50/60 px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
        >
          <option value="all">{t("Tous les statuts")}</option>
          <option value="en_attente">{t("En attente")}</option>
          <option value="contacte">{t("Contacté")}</option>
          <option value="valide">{t("Validé")}</option>
          <option value="annule">{t("Annulé")}</option>
        </select>
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">{t("Élève")}</th>
              <th className="px-4 py-3.5">{t("Âge / Sexe")}</th>
              <th className="px-4 py-3.5">{t("Téléphone")}</th>
              <th className="px-4 py-3.5">{t("Programme")}</th>
              <th className="px-4 py-3.5">{t("Date")}</th>
              <th className="px-4 py-3.5">{t("Statut")}</th>
              <th className="px-4 py-3.5">{t("Action")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-xs text-slate-500"
                >
                  {t("Aucune pré-inscription trouvée.")}
                </td>
              </tr>
            ) : (
              filtered.map((req) => {
                const currentStatus =
                  statusConfig[req.status] ?? fallbackStatus;

                return (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {req.fullName}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {req.age} {t("ans")} •{" "}
                      {t(req.gender === "garcon" ? "Garçon" : "Fille")}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-emerald-700">
                      <a
                        href={`tel:${req.phone.replace(/\s+/g, "")}`}
                        className="hover:underline"
                      >
                        {req.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {t(req.programLabel)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {req.createdAt}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${currentStatus.classes}`}
                      >
                        {t(currentStatus.label)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={req.status}
                        onChange={(e) =>
                          onStatusChange(
                            req.id,
                            e.target.value as InscriptionStatus,
                          )
                        }
                        aria-label={`${t("Statut de")} ${req.fullName}`}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
                      >
                        <option value="en_attente">{t("En attente")}</option>
                        <option value="contacte">{t("Contacté")}</option>
                        <option value="valide">{t("Validé")}</option>
                        <option value="annule">{t("Annulé")}</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
