"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSitePreferences } from "./SitePreferences";

const Navbar = () => {
  const { isArabic, setLanguage, theme, toggleTheme, t } =
    useSitePreferences();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Détecte le scroll pour activer l'effet glassmorphism et l'ombre portée
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: t("Accueil"), href: "/" },
    { name: t("Programmes"), href: "/programmes" },
    { name: t("Photos"), href: "/photos" },
    { name: t("Contact"), href: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/85 backdrop-blur-md shadow-lg shadow-slate-900/5 border-b border-slate-200/80 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo avec badge dégradé et effet de halo au survol */}
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-600/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              {/* Halo lumineux discret au survol */}
              <div className="absolute inset-0 -z-10 rounded-xl bg-emerald-400 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-60" />
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                {t("Basma")}<span className="text-emerald-600">.</span>
              </span>
              <span className="text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                {t("Coran • Préscolaire • Soutien scolaire")}
              </span>
            </div>
          </Link>

          {/* Liens de navigation Desktop avec soulignement animé */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 rounded-full bg-white/60 px-3 py-1.5 backdrop-blur-sm border border-slate-200/60 shadow-sm">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="group relative px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:text-emerald-700"
              >
                {link.name}
                {/* Barre animée sous le lien */}
                <span className="absolute bottom-1.5 left-3.5 right-3.5 h-0.5 origin-left scale-x-0 rounded-full bg-emerald-600 transition-transform duration-300 ease-out group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          {/* Boutons d'action Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLanguage(isArabic ? "fr" : "ar")}
              aria-label={
                isArabic
                  ? t("Changer la langue en français")
                  : t("Changer la langue en arabe")
              }
              className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {isArabic ? "FR" : "عربي"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isArabic
                  ? theme === "dark"
                    ? "تفعيل الوضع الفاتح"
                    : "تفعيل الوضع الداكن"
                  : theme === "dark"
                    ? "Activer le mode clair"
                    : "Activer le mode sombre"
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700 transition hover:bg-slate-100"
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
            {/* <Link
              href="#programmes"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
            >
              Horaires
            </Link> */}

            {/* Bouton principal avec effet brillance (shimmer) au survol */}
            <Link
              href="/inscription"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/25 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-600/40 hover:-translate-y-0.5"
            >
              {/* Reflet qui traverse le bouton */}
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span>{t("S'inscrire")}</span>
              <svg
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
          </div>

          {/* Bouton Hamburger Mobile animé */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={isArabic ? "فتح القائمة" : "Ouvrir le menu"}
            className="inline-flex md:hidden items-center justify-center rounded-xl border border-slate-200 bg-white/90 p-2.5 text-slate-700 shadow-sm transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <div className="flex h-5 w-5 flex-col items-center justify-center gap-1.5">
              <span
                className={`h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${
                  mobileMenuOpen ? "translate-y-2 rotate-45" : ""
                }`}
              />
              <span
                className={`h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${
                  mobileMenuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-0.5 w-5 rounded-full bg-current transition-all duration-300 ${
                  mobileMenuOpen ? "-translate-y-2 -rotate-45" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Menu Mobile déroulant fluide */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mx-4 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-xl">
          <div className="mb-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLanguage(isArabic ? "fr" : "ar")}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
            >
              {isArabic ? "FR" : "عربي"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isArabic
                  ? theme === "dark"
                    ? "تفعيل الوضع الفاتح"
                    : "تفعيل الوضع الداكن"
                  : theme === "dark"
                    ? "Activer le mode clair"
                    : "Activer le mode sombre"
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
          </div>
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                <span>{link.name}</span>
                <span className="text-emerald-500">→</span>
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            <Link
              href="#programmes"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {isArabic ? "المواعيد" : "Horaires"}
            </Link>
            <Link
              href="#inscription"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20"
            >
              {t("S'inscrire")}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
