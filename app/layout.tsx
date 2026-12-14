import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SitePreferencesProvider } from "@/components/SitePreferences";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Basma — École privée • Soutien scolaire, Éveil dès 4 ans & Coran",
  description:
    "Un espace éducatif bienveillant et structuré dédié aux cours de soutien scolaire, à l'éveil dès 4 ans et à l'apprentissage du Coran.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${jakarta.variable} font-sans antialiased bg-slate-50 text-slate-900`}
      >
        <SitePreferencesProvider>{children}</SitePreferencesProvider>
      </body>
    </html>
  );
}
