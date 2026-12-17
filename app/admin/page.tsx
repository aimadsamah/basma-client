"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import StatsCards from "@/components/admin/StatsCards";
import InscriptionsTable from "@/components/admin/InscriptionsTable";
import { useSitePreferences } from "@/components/SitePreferences";
import { InscriptionRequest, InscriptionStatus } from "@/types/admin";

type ApiInscriptionStatus = "pending" | "contacted" | "approved" | "cancelled";

interface ApiProgramRef {
  _id: string;
  slug?: string;
  title?: string;
  monthlyFee?: number;
}

interface ApiInscription {
  _id: string;
  fullName: string;
  gender: "male" | "female" | "garcon" | "fille";
  age: number;
  phone: string;
  program: string;
  programId?: ApiProgramRef | null;
  programLabel?: string;
  status: ApiInscriptionStatus | InscriptionStatus | string;
  createdAt: string;
}

const API_URL = "/api";
const INSCRIPTIONS_URL = `${API_URL}/inscriptions`;

const API_TO_UI_STATUS: Record<string, InscriptionStatus> = {
  pending: "en_attente",
  contacted: "contacte",
  approved: "valide",
  cancelled: "annule",
  en_attente: "en_attente",
  contacte: "contacte",
  valide: "valide",
  annule: "annule",
};

const UI_TO_API_STATUS: Record<InscriptionStatus, ApiInscriptionStatus> = {
  en_attente: "pending",
  contacte: "contacted",
  valide: "approved",
  annule: "cancelled",
};

function normalizeStatus(status: string): InscriptionStatus {
  return API_TO_UI_STATUS[status] ?? "en_attente";
}

function formatDate(value: string, isArabic: boolean) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(isArabic ? "ar-DZ" : "fr-DZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function normalizeInscription(
  item: ApiInscription,
  isArabic: boolean,
): InscriptionRequest {
  const normalizedGender =
    item.gender === "male"
      ? "garcon"
      : item.gender === "female"
        ? "fille"
        : item.gender;

  return {
    id: item._id,
    fullName: item.fullName,
    gender: normalizedGender,
    age: item.age,
    phone: item.phone,
    program: item.programId?.slug || item.program,
    programLabel: item.programLabel || item.programId?.title || item.program,
    status: normalizeStatus(item.status),
    createdAt: formatDate(item.createdAt, isArabic),
  };
}

export default function AdminDashboardPage() {
  const { t, isArabic } = useSitePreferences();
  const [requests, setRequests] = useState<InscriptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadRequests = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(INSCRIPTIONS_URL, {
        signal,
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `HTTP ${res.status}`);
      }

      const data = (await res.json()) as ApiInscription[];
      setRequests(data.map((item) => normalizeInscription(item, isArabic)));
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les pré-inscriptions.",
      );
    } finally {
      setLoading(false);
    }
  }, [isArabic]);

  useEffect(() => {
    const controller = new AbortController();
    void loadRequests(controller.signal);

    return () => controller.abort();
  }, [loadRequests]);

  const handleStatusChange = async (
    id: string,
    newStatus: InscriptionStatus,
  ) => {
    const previous = requests;
    setError(null);

    setRequests((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (newStatus === "valide") {
          setFeedback(
            `Inscription de ${item.fullName} (${item.programLabel}) marquée comme validée.`,
          );
        }
        return { ...item, status: newStatus };
      }),
    );

    try {
      const res = await fetch(`${INSCRIPTIONS_URL}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: UI_TO_API_STATUS[newStatus] }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(
          errData?.error || "Impossible de mettre à jour le statut.",
        );
      }

      const updated = (await res.json()) as ApiInscription & {
        studentCreated?: boolean;
      };
      const normalizedStatus = normalizeStatus(updated.status);

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: normalizedStatus } : item,
        ),
      );

      if (normalizedStatus === "valide") {
        const target = previous.find((r) => r.id === id);
        setFeedback(
          updated.studentCreated
            ? `Inscription validée et élève (${target?.fullName ?? ""}) ajouté dans /admin/eleves.`
            : `Inscription de ${target?.fullName ?? ""} marquée comme validée.`,
        );
      }
    } catch (err: unknown) {
      setRequests(previous);
      setFeedback(null);
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de la mise à jour du statut.",
      );
    }
  };

  const recentRequests = requests.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* En-tête de la page */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {t("Tableau de bord")}
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {t("Suivi des pré-inscriptions et des élèves de l'école Basma.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadRequests()}
            disabled={loading}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 disabled:opacity-60"
          >
            {t("Actualiser")}
          </button>
          <Link
            href="/admin/inscriptions"
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            {t("Voir tout")}
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm">
          <span>{t(error)}</span>
          <button
            type="button"
            onClick={() => void loadRequests()}
            className="shrink-0 rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
          >
            {t("Réessayer")}
          </button>
        </div>
      )}

      {feedback && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 sm:text-sm">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-700 hover:text-emerald-950"
            aria-label={t("Fermer la notification")}
          >
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
        </div>
      ) : (
        <>
          {/* Cartes statistiques sur l'ensemble des demandes */}
          <StatsCards requests={requests} />

          {/* Section tableau (5 dernières demandes) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {t("Dernières demandes d'inscription")}
              </h2>
              <Link
                href="/admin/inscriptions"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                {t("Gérer toutes les inscriptions →")}
              </Link>
            </div>
            <InscriptionsTable
              requests={recentRequests}
              onStatusChange={handleStatusChange}
            />
          </div>
        </>
      )}
    </div>
  );
}
