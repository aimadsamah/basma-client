"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSitePreferences } from "@/components/SitePreferences";

interface ActivityPhoto {
  _id: string;
  title: string;
}

interface ActivitiesGalleryProps {
  limit?: number;
  showEmptyMessage?: boolean;
}

const ACTIVITIES_URL = "/api/activities";

export default function ActivitiesGallery({
  limit = 6,
  showEmptyMessage = false,
}: ActivitiesGalleryProps) {
  const { t } = useSitePreferences();
  const [photos, setPhotos] = useState<ActivityPhoto[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const loadPhotos = async () => {
      try {
        const response = await fetch(ACTIVITIES_URL, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as ActivityPhoto[];
        setPhotos(limit ? data.slice(0, limit) : data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void loadPhotos();
    return () => controller.abort();
  }, [limit]);

  if (
    photos.length === 0 &&
    !error &&
    (!showEmptyMessage || loading)
  ) {
    return null;
  }

  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            {t("La vie à l'école")}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t("Nos activités en images")}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {t("Découvrez quelques moments de la vie de nos élèves.")}
          </p>
        </header>

        {error ? (
          <p role="status" className="mt-8 text-center text-sm text-slate-500">
            {t("La galerie de photos est momentanément indisponible.")}
          </p>
        ) : photos.length === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-500">
            {t("Aucune photo n'a encore été ajoutée.")}
          </p>
        ) : (
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <figure
                key={photo._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  <Image
                    src={`${ACTIVITIES_URL}/${photo._id}/image`}
                    alt={photo.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-300 hover:scale-105"
                  />
                </div>
                <figcaption className="px-4 py-3 text-sm font-semibold text-slate-800">
                  {t(photo.title)}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        {limit > 0 && (
          <div className="mt-7 text-center">
            <Link
              href="/photos"
              className="inline-flex rounded-xl border border-emerald-700 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              {t("Voir toutes les photos")}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
