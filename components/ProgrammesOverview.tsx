import Link from "next/link";
import LocalizedText from "./LocalizedText";
import { getProgramPriority, sortProgramsByPriority } from "@/lib/programOrder";

interface ApiProgram {
  _id?: string;
  slug?: string;
  title?: string;
  badge?: string;
  level?: string;
  category?: string;
  ageRange?: string;
  description?: string;
  highlights?: string[];
  schedule?: string;
  monthlyFee?: number;
}

interface ProgramCardItem {
  id: string;
  slug: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const fallbackPrograms: ProgramCardItem[] = [
  {
    id: "coran",
    slug: "coran",
    badge: "Tous niveaux",
    title: "Apprentissage du Coran",
    description:
      "Un enseignement progressif et respectueux du rythme de chacun pour favoriser une mémorisation durable, une bonne récitation et de belles valeurs.",
    highlights: [
      "Mémorisation et révision encadrées",
      "Bases de lecture et prononciation",
      "Éducation aux valeurs et au comportement",
    ],
  },
  {
    id: "eveil",
    slug: "eveil-4-ans",
    badge: "Dès 4 ans",
    title: "Éveil & premiers apprentissages",
    description:
      "Un accueil doux et structuré pensé pour les tout-petits dès 4 ans afin de développer leur curiosité, leur langage et leur autonomie.",
    highlights: [
      "Activités ludiques et motricité",
      "Premiers repères et socialisation",
      "Cadre chaleureux et rassurant",
    ],
  },
  {
    id: "soutien",
    slug: "soutien-primaire",
    badge: "Primaire • CEM • Lycée",
    title: "Cours de soutien scolaire",
    description:
      "Un accompagnement régulier pour consolider les acquis, comprendre ses leçons et aborder les contrôles et examens avec sérénité.",
    highlights: [
      "Explication claire des notions clés",
      "Aide aux devoirs et méthodologie",
      "Groupes à effectif maîtrisé",
    ],
  },
];

const accents = [
  {
    accentClasses: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
    dotClass: "bg-emerald-600",
  },
  {
    accentClasses: "bg-teal-50 text-teal-800 border-teal-200/80",
    dotClass: "bg-teal-600",
  },
  {
    accentClasses: "bg-amber-50 text-amber-900 border-amber-200/80",
    dotClass: "bg-amber-600",
  },
];

const commitments = [
  {
    title: "Petits groupes",
    detail: "Plus d'attention et d'écoute pour chaque élève.",
  },
  {
    title: "Suivi attentif",
    detail: "Un cadre structuré qui aide l'enfant à progresser.",
  },
  {
    title: "Esprit bienveillant",
    detail: "Confiance en soi encouragée à chaque séance.",
  },
  {
    title: "Proximité parents",
    detail: "Des échanges simples sur l'avancement et les horaires.",
  },
];

async function getPrograms(): Promise<ProgramCardItem[]> {
  try {
    const res = await fetch(`${API_URL}/api/programs`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return fallbackPrograms;
    }

    const data = (await res.json()) as ApiProgram[];
    if (!Array.isArray(data) || data.length === 0) {
      return fallbackPrograms;
    }

    return sortProgramsByPriority(
      data.map((item, idx) => {
        const priority = getProgramPriority(item);
        const fallback =
          fallbackPrograms.find(
            (program) => getProgramPriority(program) === priority,
          ) ?? fallbackPrograms[idx % fallbackPrograms.length];
        const highlights =
          Array.isArray(item.highlights) && item.highlights.length > 0
            ? item.highlights
            : [
                ...(item.schedule ? [`Créneau : ${item.schedule}`] : []),
                ...(typeof item.monthlyFee === "number"
                  ? [
                      `Mensualité : ${item.monthlyFee.toLocaleString("fr-FR")} DA`,
                    ]
                  : []),
                ...fallback.highlights.slice(0, 1),
              ];

        return {
          id: item._id || item.slug || `prog-${idx}`,
          slug: item.slug || fallback.slug,
          badge:
            item.category || item.ageRange || item.badge || item.level || fallback.badge,
          title: item.title || fallback.title,
          description: item.description || fallback.description,
          highlights,
        };
      }),
    );
  } catch {
    return fallbackPrograms;
  }
}

const ProgrammesOverview = async () => {
  const programs = await getPrograms();

  return (
    <section
      id="programmes"
      className="relative bg-white py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête de section */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-800 sm:text-xs">
            <LocalizedText text="Nos programmes" />
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            <LocalizedText text="Trois espaces pensés pour chaque étape" />
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            <LocalizedText text="Chez Basma, chaque parcours est adapté à l'âge et aux besoins de l'enfant dans une école privée à taille humaine." />
          </p>
        </div>

        {/* Cartes de programmes */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-7">
          {programs.map((program, idx) => {
            const accent = accents[idx % accents.length];
            const isFeatured = getProgramPriority(program) === 0;

            return (
              <article
                key={program.id}
                id={program.slug}
                className={`group flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-xl hover:shadow-slate-900/5 sm:p-6 ${
                  isFeatured
                    ? "border-emerald-300 bg-emerald-50/60 ring-1 ring-emerald-200/70"
                    : "border-slate-200/90 bg-slate-50/60"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${accent.accentClasses}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${accent.dotClass}`}
                      />
                      <LocalizedText text={program.badge} />
                    </span>
                    {isFeatured && (
                      <span className="text-[11px] font-bold text-emerald-700">
                        <LocalizedText text="À l'honneur" />
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900 transition-colors group-hover:text-emerald-700 sm:text-xl">
                    <LocalizedText text={program.title} />
                  </h3>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    <LocalizedText text={program.description} />
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-slate-200/80 pt-4">
                    {program.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs text-slate-700 sm:text-sm"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        <span>
                          <LocalizedText text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={`/inscription?program=${encodeURIComponent(program.slug)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 sm:text-sm"
                  >
                    <span>
                      <LocalizedText text="Demander des infos" />
                    </span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bandeau engagements */}
        <div className="mt-10 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 sm:mt-12 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {commitments.map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white p-3.5 shadow-2xs ring-1 ring-slate-200/70"
              >
                <p className="text-xs font-bold text-slate-900 sm:text-sm">
                  <LocalizedText text={item.title} />
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                  <LocalizedText text={item.detail} />
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bloc final d'appel à l'action */}
        <div
          id="inscription"
          className="mt-10 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 p-6 text-white shadow-lg sm:mt-12 sm:p-8 lg:flex lg:items-center lg:justify-between lg:px-10"
        >
          <div className="max-w-2xl text-center lg:text-left">
            <h3 className="text-lg font-bold sm:text-2xl">
              <LocalizedText text="Vous souhaitez inscrire votre enfant ou connaître les horaires ?" />
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-100 sm:text-sm">
              <LocalizedText text="Contactez l'équipe de Basma pour le Coran en priorité, le préscolaire dès 4 ans et les cours de soutien scolaire." />
            </p>
          </div>

          <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center rounded-xl bg-white px-5 py-3 text-xs font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50 sm:w-auto sm:text-sm"
            >
              <LocalizedText text="S'inscrire / Contacter" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgrammesOverview;
