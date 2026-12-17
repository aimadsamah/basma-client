"use client";

import { useCallback, useEffect, useState } from "react";
import { useSitePreferences } from "@/components/SitePreferences";

interface ContactMessage {
  _id: string;
  name: string;
  phone: string;
  subject?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const API_URL = "/api";
const MESSAGES_URL = `${API_URL}/messages`;

function formatDate(value: string, isArabic: boolean) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(isArabic ? "ar-DZ" : "fr-DZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const MessagesAdminPage = () => {
  const { t, isArabic } = useSitePreferences();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const loadMessages = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(MESSAGES_URL, {
        signal,
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `HTTP ${res.status}`);
      }

      const data = (await res.json()) as ContactMessage[];
      setMessages(data);
      setSelectedId((prev) => prev ?? data[0]?._id ?? null);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les messages.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadMessages(controller.signal);

    return () => controller.abort();
  }, [loadMessages]);

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const updateReadStatus = async (id: string, nextIsRead: boolean) => {
    const previous = messages;
    setBusyId(id);
    setError(null);

    setMessages((prev) =>
      prev.map((msg) =>
        msg._id === id ? { ...msg, isRead: nextIsRead } : msg,
      ),
    );

    try {
      const res = await fetch(`${MESSAGES_URL}/${id}/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isRead: nextIsRead }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Mise à jour impossible.");
      }

      const updated = (await res.json()) as ContactMessage;
      setMessages((prev) =>
        prev.map((msg) => (msg._id === id ? updated : msg)),
      );
    } catch (err: unknown) {
      setMessages(previous);
      setError(
        err instanceof Error ? err.message : "Erreur lors de la mise à jour.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const toggleReadStatus = (msg: ContactMessage) => {
    void updateReadStatus(msg._id, !msg.isRead);
  };

  const handleSelectMessage = (msg: ContactMessage) => {
    setSelectedId(msg._id);
    if (!msg.isRead) {
      void updateReadStatus(msg._id, true);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const previous = messages;
    const prevSelected = selectedId;
    setBusyId(id);
    setError(null);

    const remaining = messages.filter((msg) => msg._id !== id);
    setMessages(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0]?._id ?? null);
    }

    try {
      const res = await fetch(`${MESSAGES_URL}/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Suppression impossible.");
      }
    } catch (err: unknown) {
      setMessages(previous);
      setSelectedId(prevSelected);
      setError(
        err instanceof Error ? err.message : "Erreur lors de la suppression.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const markAllAsRead = async () => {
    const previous = messages;
    setBusyId("all");
    setError(null);

    setMessages((prev) => prev.map((msg) => ({ ...msg, isRead: true })));

    try {
      const res = await fetch(`${MESSAGES_URL}/mark-all-read`, {
        method: "PATCH",
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Action impossible.");
      }
    } catch (err: unknown) {
      setMessages(previous);
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de tout marquer comme lu.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const filteredMessages = messages.filter((msg) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      msg.name.toLowerCase().includes(q) ||
      msg.phone.includes(q) ||
      (msg.subject ?? "").toLowerCase().includes(q) ||
      msg.message.toLowerCase().includes(q);

    if (filter === "unread") return matchesSearch && !msg.isRead;
    if (filter === "read") return matchesSearch && msg.isRead;
    return matchesSearch;
  });

  const selectedMessage =
    messages.find((m) => m._id === selectedId) ?? filteredMessages[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              {t("Messages de contact")}
            </h1>
            {unreadCount > 0 && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {unreadCount} {t(unreadCount > 1 ? "non lus" : "non lu")}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {t("Questions reçues depuis le formulaire de contact du site.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadMessages()}
            disabled={loading}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 disabled:opacity-60"
          >
            {t("Actualiser")}
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={busyId === "all"}
              onClick={() => void markAllAsRead()}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60"
            >
              {t("Tout marquer comme lu")}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm">
          <span>{t(error)}</span>
          <button
            type="button"
            onClick={() => void loadMessages()}
            className="shrink-0 rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
          >
            {t("Réessayer")}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder={t("Rechercher un expéditeur, numéro ou mot-clé...")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none sm:text-sm"
        />

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === "all"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("Tous")} ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === "unread"
                ? "bg-white text-emerald-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("Non lus")} ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("read")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === "read"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("Lus")} ({messages.length - unreadCount})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-7" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {filteredMessages.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/90 bg-white p-8 text-center text-xs text-slate-500">
                {t("Aucun message dans cette catégorie.")}
              </div>
            ) : (
              filteredMessages.map((msg) => {
                const isSelected = selectedMessage?._id === msg._id;
                const formatted = formatDate(msg.createdAt, isArabic);
                return (
                  <button
                    key={msg._id}
                    type="button"
                    onClick={() => handleSelectMessage(msg)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/40 shadow-sm"
                        : msg.isRead
                          ? "border-slate-200/90 bg-white hover:border-slate-300"
                          : "border-emerald-200 bg-white shadow-2xs hover:border-emerald-400"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {!msg.isRead && (
                          <span
                            aria-label={t("Non lu")}
                            className="h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                          />
                        )}
                        <p
                          className={`text-sm ${
                            msg.isRead
                              ? "font-semibold text-slate-800"
                              : "font-extrabold text-slate-900"
                          }`}
                        >
                          {msg.name}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {formatted.split(" ")[0]}
                      </span>
                    </div>

                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      {msg.phone}
                    </p>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {msg.message}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7">
            {selectedMessage ? (
              <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:p-7">
                <div>
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-lg font-bold text-slate-900">
                          {selectedMessage.name}
                        </h2>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            selectedMessage.isRead
                              ? "border-slate-200 bg-slate-100 text-slate-600"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {t(selectedMessage.isRead ? "Lu" : "Non lu")}
                        </span>
                      </div>
                      {selectedMessage.subject && (
                        <p className="mt-1 text-xs font-semibold text-slate-600">
                          {t("Sujet :")} {selectedMessage.subject}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-400">
                        {t("Reçu le")}{" "}
                        {formatDate(selectedMessage.createdAt, isArabic)}
                      </p>
                    </div>

                    <a
                      href={`tel:${selectedMessage.phone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      <span>
                        {t("Appeler :")} {selectedMessage.phone}
                      </span>
                    </a>
                  </div>

                  <div className="py-6">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {selectedMessage.message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={busyId === selectedMessage._id}
                    onClick={() => toggleReadStatus(selectedMessage)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60"
                  >
                    {selectedMessage.isRead
                      ? t("Marquer comme non lu")
                      : t("Marquer comme lu")}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === selectedMessage._id}
                    onClick={() =>
                      void handleDeleteMessage(selectedMessage._id)
                    }
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    {t("Supprimer le message")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-xs text-slate-500">
                {t("Sélectionnez un message à gauche pour le consulter.")}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesAdminPage;
