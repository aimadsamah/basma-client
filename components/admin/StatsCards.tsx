import { InscriptionRequest } from "@/types/admin";
import { useSitePreferences } from "@/components/SitePreferences";

interface StatsCardsProps {
  requests: InscriptionRequest[];
}

const StatsCards = ({ requests }: StatsCardsProps) => {
  const { t } = useSitePreferences();
  const pendingCount = requests.filter((r) => r.status === "en_attente").length;
  const validatedCount = requests.filter((r) => r.status === "valide").length;
  const coranCount = requests.filter((r) => r.program.includes("coran")).length;
  const eveilCount = requests.filter((r) => r.program === "eveil-4-ans").length;

  const stats = [
    {
      label: "Demandes en attente",
      value: pendingCount,
      subtext: "À rappeler rapidement",
      accent: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      label: "Élèves validés",
      value: validatedCount,
      subtext: "Inscriptions confirmées",
      accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      label: "Programme Coran",
      value: coranCount,
      subtext: "Demandes enregistrées",
      accent: "bg-teal-50 text-teal-700 border-teal-200",
    },
    {
      label: "Éveil dès 4 ans",
      value: eveilCount,
      subtext: "Tout-petits inscrits",
      accent: "bg-sky-50 text-sky-700 border-sky-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">
              {t(stat.label)}
            </p>
            <span
              className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${stat.accent}`}
            >
              {t("Actif")}
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {stat.value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{t(stat.subtext)}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
