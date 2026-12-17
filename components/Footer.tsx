import Link from "next/link";
import IslamicPatternBg from "./IslamicPatternBg";
import LocalizedText from "./LocalizedText";

const Footer = () => {
  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-slate-900 text-slate-400"
    >
      <IslamicPatternBg variant="dark" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-slate-900/90"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-slate-800 pb-8 md:flex-row md:items-start">
          {/* Logo et courte phrase */}
          <div className="max-w-xs">
            <Link href="#" className="inline-flex items-center gap-2.5">
              <span className="text-lg font-extrabold tracking-tight text-white">
                <LocalizedText text="Basma" /><span className="text-emerald-400">.</span>
              </span>
            </Link>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              <LocalizedText text="École privée mettant à l'honneur l'apprentissage du Coran, le préscolaire et le soutien scolaire." />
            </p>
          </div>

          {/* Liens rapides */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
            <Link
              href="/programmes"
              className="transition hover:text-emerald-400"
            >
              <LocalizedText text="Programmes" />
            </Link>

            <Link
              href="/inscription"
              className="transition hover:text-emerald-400"
            >
              <LocalizedText text="Inscription" />
            </Link>
          </div>

          {/* Contact simple */}
          <div className="space-y-1 text-xs text-slate-400 md:text-right">
            <p className="font-medium text-slate-200">05 XX XX XX XX</p>
            <p>contact@basma-ecole.dz</p>
            <p><LocalizedText text="Adresse de l'école" /></p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© 2026 <LocalizedText text="Basma" />. <LocalizedText text="Tous droits réservés." /></p>
          <p><LocalizedText text="Sam – Jeu : 08h30 – 18h00" /></p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
