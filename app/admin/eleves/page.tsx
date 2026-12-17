"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { useSitePreferences } from "@/components/SitePreferences";

type PaymentStatus = "paye" | "en_attente";
type ApiPaymentStatus = "paid" | "pending";
type ApiGender = "male" | "female";

interface ProgramItem {
  _id: string;
  slug: string;
  title: string;
  schedule?: string;
  monthlyFee?: number;
}

interface ApiProgramRef {
  _id: string;
  slug?: string;
  title?: string;
  schedule?: string;
  monthlyFee?: number;
}

interface ApiStudent {
  _id: string;
  fullName: string;
  gender: ApiGender | "garcon" | "fille";
  age: number;
  phone: string;
  program: string;
  programId?: ApiProgramRef | null;
  programLabel?: string;
  schedule?: string;
  monthlyFee: number;
  paymentStatus: ApiPaymentStatus | PaymentStatus | string;
  month?: string;
}

interface StudentRecord {
  id: string;
  fullName: string;
  gender: "garcon" | "fille";
  age: number;
  phone: string;
  program: string;
  programLabel: string;
  schedule: string;
  monthlyFee: number;
  paymentStatus: PaymentStatus;
  month: string;
}

const API_URL = "/api";
const STUDENTS_URL = `${API_URL}/students`;
const PROGRAMS_URL = `${API_URL}/programs`;

function toApiGender(gender: "garcon" | "fille"): ApiGender {
  return gender === "garcon" ? "male" : "female";
}

function toUiGender(gender: ApiStudent["gender"]): "garcon" | "fille" {
  return gender === "male" || gender === "garcon" ? "garcon" : "fille";
}

function toApiPayment(status: PaymentStatus): ApiPaymentStatus {
  return status === "paye" ? "paid" : "pending";
}

function toUiPayment(status: string): PaymentStatus {
  return status === "paid" || status === "paye" ? "paye" : "en_attente";
}

function normalizeStudent(item: ApiStudent): StudentRecord {
  return {
    id: item._id,
    fullName: item.fullName,
    gender: toUiGender(item.gender),
    age: item.age,
    phone: item.phone,
    program: item.programId?.slug || item.program,
    programLabel: item.programLabel || item.programId?.title || item.program,
    schedule: item.schedule || item.programId?.schedule || "À définir",
    monthlyFee: item.monthlyFee,
    paymentStatus: toUiPayment(item.paymentStatus),
    month: item.month || "2026-12",
  };
}

const ElevesAdminPage = () => {
  const { t, isArabic } = useSitePreferences();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [selectedMonth, setSelectedMonth] = useState("2026-12");
  const [search, setSearch] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);

  // État du formulaire d'ajout manuel
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<"garcon" | "fille">("garcon");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [program, setProgram] = useState("");
  const [schedule, setSchedule] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("3000");
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>("en_attente");

  const loadPrograms = useCallback(async (signal?: AbortSignal) => {
    setLoadingPrograms(true);

    try {
      const res = await fetch(PROGRAMS_URL, {
        signal,
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `HTTP ${res.status}`);
      }

      const data = (await res.json()) as ProgramItem[];
      setPrograms(data);

      if (data.length > 0) {
        setProgram((prev) => prev || data[0].slug);
        setMonthlyFee((prev) =>
          prev === "3000" && typeof data[0].monthlyFee === "number"
            ? String(data[0].monthlyFee)
            : prev,
        );
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les programmes.",
      );
    } finally {
      setLoadingPrograms(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadPrograms(controller.signal);
    return () => controller.abort();
  }, [loadPrograms]);

  const loadStudents = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({ month: selectedMonth });
      if (programFilter !== "all") params.set("program", programFilter);
      if (paymentFilter !== "all") {
        params.set(
          "paymentStatus",
          toApiPayment(paymentFilter as PaymentStatus),
        );
      }

      try {
        const res = await fetch(`${STUDENTS_URL}?${params.toString()}`, {
          signal,
          credentials: "include",
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.error || `HTTP ${res.status}`);
        }

        const data = (await res.json()) as ApiStudent[];
        setStudents(data.map(normalizeStudent));
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les élèves.",
        );
      } finally {
        setLoading(false);
      }
    },
    [selectedMonth, programFilter, paymentFilter],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadStudents(controller.signal);
    return () => controller.abort();
  }, [loadStudents]);

  const handleProgramSelect = (progSlug: string) => {
    setProgram(progSlug);
    const found = programs.find((p) => p.slug === progSlug);
    if (found) {
      if (typeof found.monthlyFee === "number") {
        setMonthlyFee(String(found.monthlyFee));
      }
      if (!schedule.trim() && found.schedule) {
        setSchedule(found.schedule);
      }
    }
  };

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !age || !phone.trim()) return;

    const selectedProgram = programs.find((p) => p.slug === program);
    const resolvedSlug = selectedProgram?.slug ?? program;
    const resolvedLabel = selectedProgram?.title ?? program;
    const resolvedFee =
      Number(monthlyFee) || selectedProgram?.monthlyFee || 3000;

    if (!resolvedSlug) {
      setError("Veuillez sélectionner un programme.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(STUDENTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: fullName.trim(),
          gender: toApiGender(gender),
          age: Number(age),
          phone: phone.trim(),
          ...(selectedProgram?._id ? { programId: selectedProgram._id } : {}),
          program: resolvedSlug,
          programLabel: resolvedLabel,
          schedule: schedule.trim() || selectedProgram?.schedule || "TBD",
          monthlyFee: resolvedFee,
          paymentStatus: toApiPayment(paymentStatus),
          month: selectedMonth,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Erreur lors de l'ajout de l'élève.");
      }

      const created = (await res.json()) as ApiStudent;
      setStudents((prev) => [normalizeStudent(created), ...prev]);

      setFullName("");
      setAge("");
      setPhone("");
      setSchedule("");
      setPaymentStatus("en_attente");
      setShowAddForm(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer l'élève.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const togglePaymentStatus = async (student: StudentRecord) => {
    const nextUiStatus: PaymentStatus =
      student.paymentStatus === "paye" ? "en_attente" : "paye";
    const previous = students;

    setBusyId(student.id);
    setError(null);

    setStudents((prev) =>
      prev.map((item) =>
        item.id === student.id
          ? { ...item, paymentStatus: nextUiStatus }
          : item,
      ),
    );

    try {
      const res = await fetch(`${STUDENTS_URL}/${student.id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          paymentStatus: toApiPayment(nextUiStatus),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(
          errData?.error || "Mise à jour du paiement impossible.",
        );
      }

      const updated = (await res.json()) as ApiStudent;
      setStudents((prev) =>
        prev.map((item) =>
          item.id === student.id
            ? { ...item, paymentStatus: toUiPayment(updated.paymentStatus) }
            : item,
        ),
      );
    } catch (err: unknown) {
      setStudents(previous);
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de la mise à jour du paiement.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    const previous = students;
    setBusyId(id);
    setError(null);
    setStudents((prev) => prev.filter((item) => item.id !== id));

    try {
      const res = await fetch(`${STUDENTS_URL}/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Suppression impossible.");
      }
    } catch (err: unknown) {
      setStudents(previous);
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression de l'élève.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const filteredStudents = students.filter((student) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      student.fullName.toLowerCase().includes(q) ||
      student.phone.includes(q);
    const matchesProgram =
      programFilter === "all" || student.program === programFilter;
    const matchesPayment =
      paymentFilter === "all" || student.paymentStatus === paymentFilter;

    return matchesSearch && matchesProgram && matchesPayment;
  });

  const totalPaidAmount = students
    .filter((s) => s.paymentStatus === "paye")
    .reduce((acc, s) => acc + s.monthlyFee, 0);

  const totalPendingAmount = students
    .filter((s) => s.paymentStatus === "en_attente")
    .reduce((acc, s) => acc + s.monthlyFee, 0);

  const paidCount = students.filter((s) => s.paymentStatus === "paye").length;

  return (
    <div className="space-y-6">
      {/* En-tête de page + bouton d'ajout */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {t("Élèves inscrits & paiements mensuels")}
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {t(
              "Ajoutez un élève sur place, suivez les groupes et mettez à jour les mensualités.",
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="month"
            aria-label={t("Mois de suivi des paiements")}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs focus:border-emerald-600 focus:outline-none sm:text-sm"
          />

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:text-sm"
          >
            <span>
              {showAddForm
                ? t("Fermer le formulaire")
                : t("+ Ajouter un élève")}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm">
          <span>{t(error)}</span>
          <button
            type="button"
            onClick={() => {
              void loadPrograms();
              void loadStudents();
            }}
            className="shrink-0 rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
          >
            {t("Réessayer")}
          </button>
        </div>
      )}

      {/* Formulaire d'ajout manuel (dépliable) */}
      {showAddForm && (
        <form
          onSubmit={(e) => void handleAddStudent(e)}
          className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-md sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              {t("Nouvel élève (inscription sur place)")}
            </h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              {t("Ajout manuel")}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label
                htmlFor="stu-name"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Nom et prénom *")}
              </label>
              <input
                id="stu-name"
                type="text"
                required
                placeholder={t("Ex : Salim Haddad")}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="stu-gender"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Sexe *")}
              </label>
              <select
                id="stu-gender"
                value={gender}
                onChange={(e) =>
                  setGender(e.target.value as "garcon" | "fille")
                }
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              >
                <option value="garcon">{t("Garçon")}</option>
                <option value="fille">{t("Fille")}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="stu-age"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Âge (ans) *")}
              </label>
              <input
                id="stu-age"
                type="number"
                min={4}
                max={25}
                required
                placeholder={t("Ex : 9")}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="stu-phone"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Téléphone parent *")}
              </label>
              <input
                id="stu-phone"
                type="tel"
                required
                placeholder="05 50 00 00 00"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="stu-program"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Programme *")}
              </label>
              <select
                id="stu-program"
                value={program}
                required
                disabled={loadingPrograms || programs.length === 0}
                onChange={(e) => handleProgramSelect(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none disabled:opacity-60"
              >
                {loadingPrograms ? (
                  <option value="">{t("Chargement...")}</option>
                ) : programs.length === 0 ? (
                  <option value="">{t("Aucun programme")}</option>
                ) : (
                  programs.map((prog) => (
                    <option key={prog._id} value={prog.slug}>
                      {prog.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="stu-schedule"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Groupe / Créneau")}
              </label>
              <input
                id="stu-schedule"
                type="text"
                placeholder={t("Ex : Sam & Mar • 15h00")}
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="stu-fee"
                className="block text-xs font-semibold text-slate-700"
              >
                {t("Mensualité (DA)")}
              </label>
              <input
                id="stu-fee"
                type="number"
                min={0}
                step={100}
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={paymentStatus === "paye"}
                onChange={(e) =>
                  setPaymentStatus(e.target.checked ? "paye" : "en_attente")
                }
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t("Mensualité du mois déjà réglée")}</span>
            </label>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t("Annuler")}
              </button>
              <button
                type="submit"
                disabled={
                  submitting || loadingPrograms || programs.length === 0
                }
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting
                  ? t("Enregistrement...")
                  : t("Enregistrer l'élève")}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Résumé des paiements mensuels */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            {t("Élèves inscrits")} ({selectedMonth})
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {students.length} {t("élèves")}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            {paidCount} {t("à jour de paiement")}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            {t("Montant encaissé")}
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {totalPaidAmount.toLocaleString(isArabic ? "ar-DZ" : "fr-FR")}{" "}
            {t("DA")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {t("Paiements marqués comme payés")}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            {t("Reste à encaisser")}
          </p>
          <p className="mt-2 text-2xl font-extrabold text-amber-700">
            {totalPendingAmount.toLocaleString(isArabic ? "ar-DZ" : "fr-FR")}{" "}
            {t("DA")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {students.length - paidCount} {t("élève(s) en attente")}
          </p>
        </div>
      </div>

      {/* Tableau des élèves & paiements */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <input
            type="text"
            placeholder={t("Rechercher un élève ou un téléphone...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
            >
              <option value="all">{t("Tous les programmes")}</option>
              {programs.map((prog) => (
                <option key={prog._id} value={prog.slug}>
                  {prog.title}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
            >
              <option value="all">{t("Tous les paiements")}</option>
              <option value="paye">{t("Payé")}</option>
              <option value="en_attente">{t("En attente")}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">{t("Élève")}</th>
                <th className="px-5 py-3.5">{t("Programme & créneau")}</th>
                <th className="px-5 py-3.5">{t("Téléphone")}</th>
                <th className="px-5 py-3.5">{t("Mensualité")}</th>
                <th className="px-5 py-3.5">{t("Statut")}</th>
                <th className="px-5 py-3.5">{t("Paiement")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    {t("Chargement des élèves...")}
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    {t("Aucun élève trouvé avec ces filtres.")}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">
                        {student.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {student.age} {t("ans")} •{" "}
                        {t(student.gender === "garcon" ? "Garçon" : "Fille")}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        {t(student.programLabel)}
                      </span>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {student.schedule}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={`tel:${student.phone.replace(/\s+/g, "")}`}
                        className="font-semibold text-slate-800 hover:text-emerald-700"
                      >
                        {student.phone}
                      </a>
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {student.monthlyFee.toLocaleString(
                        isArabic ? "ar-DZ" : "fr-FR",
                      )}{" "}
                      {t("DA")}
                    </td>
                    <td className="px-5 py-4">
                      {student.paymentStatus === "paye" ? (
                        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {t("Payé")}
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          {t("En attente")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() => void togglePaymentStatus(student)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                            student.paymentStatus === "paye"
                              ? "border-slate-300 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                              : "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                          }`}
                        >
                          {student.paymentStatus === "paye"
                            ? t("Marquer en attente")
                            : t("Marquer payé")}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() => void handleDeleteStudent(student.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                        >
                          {t("Supprimer")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ElevesAdminPage;
