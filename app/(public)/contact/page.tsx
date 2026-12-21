"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import IslamicPatternBg from "@/components/IslamicPatternBg";
import { useSitePreferences } from "@/components/SitePreferences";

interface ContactFormData {
  name: string;
  phone: string;
  subject: string;
  message: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const ContactPage = () => {
  const { t } = useSitePreferences();
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.message.trim()
    ) {
      setError(t("Veuillez remplir tous les champs obligatoires."));
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          subject: formData.subject.trim() || "Demande de contact",
          message: formData.message.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || "Erreur lors de l'envoi du message.");
      }

      setIsSubmitted(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de joindre le serveur.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 pt-24 pb-16 sm:pt-32 sm:pb-24">
      {/* Motifs géométriques islamiques en arrière-plan */}
      <IslamicPatternBg variant="light" />

      {/* Voile dégradé doux */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-50/40 via-slate-50/80 to-slate-50"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Lien de retour */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-emerald-700 sm:text-sm"
          >
            <span>←</span>
            <span>{t("Retour à l'accueil")}</span>
          </Link>
        </div>

        {/* En-tête */}
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-800 sm:text-xs">
            {t("Contact & Accès • Basma")}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t("Venez nous rencontrer ou posez vos questions")}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-base">
            {t(
              "Notre équipe vous accueille pour le Coran en priorité, le préscolaire dès 4 ans et les cours de soutien scolaire.",
            )}
          </p>
        </div>

        {/* Grille principale : Coordonnées + Formulaire | Carte Google Maps */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Colonne gauche (6 cols) : Infos & Formulaire */}
          <div className="space-y-6 lg:col-span-6">
            {/* Cartes de contact rapide */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                </div>
                <p className="mt-3 text-xs font-bold text-slate-900 sm:text-sm">
                  {t("Téléphone")}
                </p>
                <a
                  href="tel:+213000000000"
                  className="mt-0.5 block text-xs font-medium text-emerald-700 hover:underline sm:text-sm"
                >
                  05 XX XX XX XX
                </a>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <p className="mt-3 text-xs font-bold text-slate-900 sm:text-sm">
                  {t("Horaires d'accueil")}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {t("Sam – Jeu : 08h30 – 18h00")}
                </p>
              </div>
            </div>

            {/* Formulaire de message */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-7">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                {t("Envoyer un message")}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {t(
                  "Une question sur les tarifs, les niveaux ou les créneaux ?",
                )}
              </p>

              {isSubmitted ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <p className="text-sm font-bold text-emerald-900">
                    {t("Message envoyé avec succès !")}
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">
                    {t("Merci")} {formData.name || t("pour votre message")},{" "}
                    {t("nous vous répondrons rapidement par téléphone.")}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setError("");
                      setFormData({
                        name: "",
                        phone: "",
                        subject: "",
                        message: "",
                      });
                    }}
                    className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    {t("Envoyer un autre message")}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm">
                      {t(error)}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contactName"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        {t("Nom du parent ou élève *")}
                      </label>
                      <input
                        id="contactName"
                        type="text"
                        required
                        placeholder={t("Votre nom")}
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contactPhone"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        {t("Téléphone")} *
                      </label>
                      <input
                        id="contactPhone"
                        type="tel"
                        required
                        placeholder="05 XX XX XX XX"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contactMessage"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      {t("Votre message *")}
                    </label>
                    <textarea
                      id="contactMessage"
                      rows={4}
                      required
                      placeholder={t(
                        "Précisez votre demande (niveau scolaire, âge de l'enfant, horaires souhaités...)",
                      )}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      className="mt-1 block w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting
                      ? t("Envoi en cours...")
                      : t("Envoyer le message")}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Colonne droite (6 cols) : Carte Google Maps + Adresse */}
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 lg:col-span-6">
            {/* Intégration iframe Google Maps */}
            <div className="relative h-72 w-full bg-slate-100 sm:h-96 lg:h-full lg:min-h-[380px]">
              <iframe
                title={t("Localisation de l'école Basma sur Google Maps")}
                src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3196.743048494543!2d5.842738074581316!3d36.75273827037541!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzbCsDQ1JzA5LjgiTiA1wrA1MCc0My4xIkU!5e0!3m2!1sfr!2sdz!4v1797811795172!5m2!1sfr!2sdz"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Barre d'adresse et lien direct Google Maps */}
            <div className="border-t border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {t("École Privée Basma")}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {t("Adresse exacte de l'école (à personnaliser)")}
                    </p>
                  </div>
                </div>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=36.3650,6.6147"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
                >
                  <span>{t("Ouvrir dans Google Maps")}</span>
                  <span>↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
