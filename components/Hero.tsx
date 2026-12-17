 "use client";

import { useSitePreferences } from "./SitePreferences";
import IslamicPatternBg from "./IslamicPatternBg";

const Hero = () => {
  const { t } = useSitePreferences();
  const focusAreas = [
    {
      title: "Apprentissage du Coran",
      description:
        "Mémorisation, récitation et valeurs spirituelles à un rythme adapté.",
      featured: true,
    },
    {
      title: "Préscolaire • dès 4 ans",
      description:
        "Éveil, douceur et premières bases dans un cadre adapté aux tout-petits.",
    },
    {
      title: "Cours de soutien",
      description:
        "Remise à niveau, devoirs et préparation aux examens en petits groupes.",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-slate-50 pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-28">
      {/* Motifs géométriques islamiques en arrière-plan */}
      <IslamicPatternBg variant="light" />

      {/* Voile dégradé doux pour garder le texte parfaitement lisible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-90/35 via-slate-70/70 to-slate-50"
      />

      {/* Halos lumineux d'arrière-plan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-emerald-100/60 blur-3xl sm:h-96 sm:w-96"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full bg-teal-100/50 blur-3xl sm:h-80 sm:w-80"
      />

      {/* Contenu principal au premier plan (z-10) */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : Contenu principal */}
          <div className="text-center lg:col-span-7 lg:text-left">
            {/* Badge discret sur petit écran */}
            <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3 py-1 text-[11px] font-medium text-emerald-800 backdrop-blur-xs sm:gap-2 sm:rounded-full sm:px-3.5 sm:py-1.5 sm:text-sm">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 sm:h-2 sm:w-2" />
              <span>
                {t(
                  "École privée • Apprentissage du Coran, préscolaire & soutien scolaire",
                )}
              </span>
            </div>

            {/* Titre principal */}
            <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-slate-900 sm:mt-6 sm:text-5xl sm:leading-tight lg:text-6xl">
              {t("Grandir et réussir ensemble avec")}{" "}
              <span className="text-emerald-600">{t("Basma")}</span>
            </h1>

            {/* Description */}
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:mt-6 sm:text-lg lg:mx-0">
              {t(
                "Un cadre éducatif bienveillant où l'apprentissage du Coran est au cœur du projet, suivi du préscolaire dès 4 ans et du soutien scolaire.",
              )}
            </p>

            {/* Boutons d'action */}
            <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-4 lg:justify-start">
              <a
                href="/inscription"
                className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto sm:px-7 sm:py-3.5 sm:text-base"
              >
                {t("S'inscrire")}
              </a>
              <a
                href="/programmes"
                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white/90 px-5 py-3 text-sm font-semibold text-slate-700 backdrop-blur-xs transition hover:border-emerald-600 hover:text-emerald-700 sm:w-auto sm:px-7 sm:py-3.5 sm:text-base"
              >
                {t("Nos programmes")}
              </a>
            </div>

            {/* 3 axes forts */}
            <div className="mt-8 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-6 text-left sm:mt-10 sm:grid-cols-3 sm:gap-4 sm:pt-8">
              {focusAreas.map((area) => (
                <div
                  key={area.title}
                  className={`rounded-xl p-3.5 shadow-sm ring-1 backdrop-blur-xs sm:p-4 ${
                    area.featured
                      ? "bg-emerald-50/90 ring-emerald-200"
                      : "bg-white/95 ring-slate-200/80"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 sm:text-sm">
                    {t(area.title)}
                  </p>
                  <p className="mt-1 text-[11px] leading-normal text-slate-500 sm:text-xs sm:leading-relaxed">
                    {t(area.description)}
                  </p>
                  {area.featured && (
                    <span className="mt-2 inline-flex text-[10px] font-bold text-emerald-700 sm:text-[11px]">
                      {t("À l'honneur")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Colonne droite : Carte de présentation */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl sm:p-6">
                {/* Carte visuelle principale avec motif islamique fin */}
                <div className="relative flex min-h-[180px] w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-800 to-emerald-600 p-4 text-center text-white sm:aspect-[4/3] sm:p-6">
                  <IslamicPatternBg variant="dark" />

                  {/* Arche ogivale fine en encadrement intérieur */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-t-full border border-white/15"
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <span className="rounded-lg bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-xs sm:px-3 sm:text-xs">
                      {t("Coran • Préscolaire • Soutien scolaire")}
                    </span>
                    <p className="mt-2.5 text-lg font-bold leading-snug sm:mt-4 sm:text-2xl">
                      {t("Un cadre rassurant pour les enfants et les parents")}
                    </p>
                    <p className="mt-1.5 text-[11px] text-emerald-100 sm:mt-2 sm:text-sm">
                      {t("Groupes à effectif maîtrisé • Écoute et régularité")}
                    </p>
                  </div>
                </div>

                {/* Encart d'information en bas de carte */}
                <div className="mt-3.5 flex flex-col items-start justify-between gap-2.5 rounded-xl bg-slate-50 p-3 sm:mt-5 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 sm:text-sm">
                      {t("Accueil & orientation des parents")}
                    </p>
                    <p className="text-[11px] text-slate-500 sm:text-xs">
                      {t("Renseignez-vous sur les horaires et places disponibles")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 sm:px-3 sm:py-1.5 sm:text-xs">
                    {t("Infos")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
