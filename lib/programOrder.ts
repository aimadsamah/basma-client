type ProgramOrderEntry = {
  slug?: string;
  title?: string;
  category?: string;
  badge?: string;
};

export function getProgramPriority(program: ProgramOrderEntry) {
  const description = [program.slug, program.title, program.category, program.badge]
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (
    description.includes("coran") ||
    description.includes("quran") ||
    description.includes("القرآن")
  ) {
    return 0;
  }
  if (
    description.includes("prescolaire") ||
    description.includes("pre-scolaire") ||
    description.includes("pre scolaire") ||
    description.includes("maternelle") ||
    description.includes("eveil") ||
    description.includes("تمهيدي")
  ) {
    return 1;
  }
  if (description.includes("soutien") || description.includes("الدعم")) return 2;
  return 3;
}

export function sortProgramsByPriority<T extends ProgramOrderEntry>(
  programs: readonly T[],
) {
  return programs
    .map((program, index) => ({ program, index }))
    .sort(
      (a, b) =>
        getProgramPriority(a.program) - getProgramPriority(b.program) ||
        a.index - b.index,
    )
    .map(({ program }) => program);
}
