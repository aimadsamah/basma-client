"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSitePreferences } from "@/components/SitePreferences";

interface ActivityPhoto {
  _id: string;
  title: string;
  createdAt: string;
}

const ACTIVITIES_URL = "/api/activities";
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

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

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Impossible de lire la photo sélectionnée."));
    };
    reader.onerror = () =>
      reject(new Error("Impossible de lire la photo sélectionnée."));
    reader.readAsDataURL(file);
  });
}

export default function AdminActivitiesPage() {
  const { t, isArabic } = useSitePreferences();
  const [photos, setPhotos] = useState<ActivityPhoto[]>([]);
  const [title, setTitle] = useState("");
  const [imageData, setImageData] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const uploadFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(ACTIVITIES_URL, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              await response.json().catch(() => null),
              `HTTP ${response.status}`,
            ),
          );
        }
        return (await response.json()) as ActivityPhoto[];
      })
      .then(setPhotos)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger les photos.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    setImageData(null);
    setPreviewUrl(null);
    setError(null);
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choisissez une image au format JPEG, PNG ou WebP.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("La photo doit faire 4 Mo maximum.");
      event.target.value = "";
      return;
    }

    try {
      const dataUrl = await readAsDataUrl(file);
      setImageData(dataUrl);
      setPreviewUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de lire la photo.",
      );
    }
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!imageData) {
      setError("Sélectionnez une photo avant de l'ajouter.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(ACTIVITIES_URL, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), image: imageData }),
      });
      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            await response.json().catch(() => null),
            "Impossible d'ajouter la photo.",
          ),
        );
      }
      const created = (await response.json()) as ActivityPhoto;
      setPhotos((previous) => [created, ...previous]);
      setTitle("");
      setImageData(null);
      setPreviewUrl(null);
      uploadFormRef.current?.reset();
      setNotice("La photo a été ajoutée à la galerie.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'ajout de la photo.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (photo: ActivityPhoto) => {
    if (!window.confirm(`${t("Supprimer cette photo ?")}\n${photo.title}`)) {
      return;
    }
    setBusyId(photo._id);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(`${ACTIVITIES_URL}/${photo._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            await response.json().catch(() => null),
            "Impossible de supprimer la photo.",
          ),
        );
      }
      setPhotos((previous) =>
        previous.filter((item) => item._id !== photo._id),
      );
      setNotice("La photo a été supprimée.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression de la photo.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {t("Photos des activités")}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {t("Ajoutez des photos des activités de l'école. Elles apparaîtront sur la page d'accueil.")}
        </p>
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

      <form
        ref={uploadFormRef}
        onSubmit={(event) => void handleUpload(event)}
        className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-[1fr_1.2fr_auto] sm:items-end sm:p-6"
      >
        <label className="block text-sm font-semibold text-slate-700">
          {t("Légende de la photo")}
          <input
            required
            minLength={2}
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t("Ex. Atelier de lecture")}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          {t("Photo (JPEG, PNG ou WebP, 4 Mo maximum)")}
          <input
            required
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => void handleFileChange(event)}
            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:me-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:font-semibold file:text-emerald-700"
          />
          {previewUrl && (
            <span className="mt-2 block text-xs font-normal text-slate-500">
              {t("Aperçu de la photo sélectionnée")}
            </span>
          )}
        </label>
        <button
          type="submit"
          disabled={saving || !imageData}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? t("Ajout...") : t("Ajouter la photo")}
        </button>
        {previewUrl && (
          <div className="relative aspect-video overflow-hidden rounded-xl sm:col-span-3 sm:max-w-sm">
            <Image
              src={previewUrl}
              alt={t("Aperçu de la photo")}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        )}
      </form>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          {t("Photos publiées")} ({photos.length})
        </h2>
        {loading ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            {t("Chargement...")}
          </p>
        ) : photos.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t("Aucune photo n'a encore été ajoutée.")}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <article
                key={photo._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-video bg-slate-100">
                  <Image
                    src={`${ACTIVITIES_URL}/${photo._id}/image`}
                    alt={photo.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(photo.createdAt).toLocaleDateString(
                        isArabic ? "ar-DZ" : "fr-DZ",
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(photo)}
                    disabled={busyId === photo._id}
                    className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    {busyId === photo._id ? t("Suppression...") : t("Supprimer")}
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
